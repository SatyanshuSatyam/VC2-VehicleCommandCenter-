const { Trip, Booking, Driver, Vehicle, Expense, sequelize } = require('../models');
const { calculateTripEarnings, calculateDriverCost } = require('../utils/calculations');

exports.getAllTrips = async (req, res, next) => {
  try {
    const { vehicleId, status } = req.query;
    const where = status ? { status } : {};
    const bWhere = vehicleId ? { vehicleId } : {};
    const rows = await Trip.findAll({
      where,
      include: [
        { model: Booking, as: 'booking', where: Object.keys(bWhere).length ? bWhere : undefined,
          include: [{ model: Vehicle, as: 'vehicle' }] },
        { model: Driver, as: 'driver' },
      ],
      order: [['startDateTime','DESC']],
    });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getTripById = async (req, res, next) => {
  try {
    const t = await Trip.findByPk(req.params.id, {
      include: [{ model: Booking, as: 'booking', include: [{ model: Vehicle, as: 'vehicle' }] }, { model: Driver, as: 'driver' }],
    });
    if (!t) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: t });
  } catch (e) { next(e); }
};

exports.createTrip = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const { bookingId, driverId, startDateTime, startOdometer, journeyFrom, journeyTo, notes } = req.body;
      const booking = await Booking.findByPk(bookingId, { transaction: t });
      if (!booking || booking.status !== 'active') throw new Error('Invalid or inactive booking');
      const driver = driverId ? await Driver.findByPk(driverId, { transaction: t }) : null;
      if (driverId && (!driver || driver.status !== 'available')) throw new Error('Driver not available');
      const trip = await Trip.create({ bookingId, driverId, startDateTime, startOdometer, journeyFrom, journeyTo, notes, status: 'ongoing' }, { transaction: t });
      if (driver) await driver.update({ status: 'on-trip' }, { transaction: t });
      await Vehicle.update({ status: 'rented' }, { where: { id: booking.vehicleId }, transaction: t });
      return trip;
    });
    res.status(201).json({ success: true, data: result });
  } catch (e) { next(e); }
};

exports.completeTrip = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const trip = await Trip.findByPk(req.params.id, {
        include: [{ model: Booking, as: 'booking' }, { model: Driver, as: 'driver' }], transaction: t,
      });
      if (!trip || trip.status !== 'ongoing') throw new Error('Trip not found or already completed');
      const { endDateTime, endOdometer } = req.body;
      const distanceKm    = parseFloat(endOdometer) - parseFloat(trip.startOdometer);
      const durationHours = (new Date(endDateTime) - new Date(trip.startDateTime)) / 3600000;
      const earnings      = calculateTripEarnings(trip.booking, { ...trip.toJSON(), distanceKm, endDateTime });
      const { driverCost, overtimeHours } = trip.driver
        ? calculateDriverCost({ ...trip.toJSON(), endDateTime }, trip.driver)
        : { driverCost: 0, overtimeHours: 0 };
      await trip.update({ endDateTime, endOdometer, distanceKm, durationHours, earnings, driverCost, overtimeHours, status: 'completed' }, { transaction: t });
      await Vehicle.update({ currentOdometer: endOdometer, status: 'available' }, { where: { id: trip.booking.vehicleId }, transaction: t });
      if (trip.driver) await trip.driver.update({ status: 'available' }, { transaction: t });
      if (driverCost > 0) await Expense.create({ vehicleId: trip.booking.vehicleId, category: 'driver-payment', amount: driverCost, date: new Date(endDateTime).toISOString().split('T')[0], description: 'Driver payment — ' + trip.tripNumber }, { transaction: t });
      return trip;
    });
    res.json({ success: true, data: result });
  } catch (e) { next(e); }
};
