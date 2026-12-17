const { Trip, Booking, Client, Driver, Vehicle, Expense, DamageLog, sequelize } = require('../models');
const { calculateTripEarnings, calculateDriverCost } = require('../utils/calculations');
const { checkOdometerReading } = require('../utils/odometer');

const badRequest = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const TRIP_INCLUDE = [
  { model: Booking, as: 'booking', include: [{ model: Vehicle, as: 'vehicle' }, { model: Client, as: 'client' }] },
  { model: Driver,  as: 'driver' },
];

exports.getAllTrips = async (req, res, next) => {
  try {
    const { vehicleId, status } = req.query;
    const where = status ? { status } : {};
    const rows = await Trip.findAll({
      where,
      include: [
        {
          model: Booking,
          as: 'booking',
          where: vehicleId ? { vehicleId } : undefined,
          include: [{ model: Vehicle, as: 'vehicle' }, { model: Client, as: 'client' }],
        },
        { model: Driver, as: 'driver' },
      ],
      order: [['startDateTime', 'DESC']],
    });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findByPk(req.params.id, { include: TRIP_INCLUDE });
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: trip });
  } catch (e) { next(e); }
};

exports.createTrip = async (req, res, next) => {
  try {
    const {
      bookingId, driverId, startDateTime, startOdometer,
      journeyFrom, journeyTo, notes,
    } = req.body;

    if (!bookingId || !startDateTime || startOdometer === undefined || startOdometer === '') {
      throw badRequest('Booking, start date/time and start odometer are required');
    }

    const warnings = [];
    const result = await sequelize.transaction(async (t) => {
      const booking = await Booking.findByPk(bookingId, { transaction: t });
      if (!booking || booking.status !== 'active') throw badRequest('Invalid or inactive booking');

      const ongoing = await Trip.findOne({ where: { bookingId, status: 'ongoing' }, transaction: t });
      if (ongoing) throw badRequest('This booking already has an ongoing trip');

      const vehicle = await Vehicle.findByPk(booking.vehicleId, { transaction: t });
      if (!vehicle) throw badRequest('Vehicle not found');
      warnings.push(...checkOdometerReading({
        reading: startOdometer,
        lastReading: vehicle.currentOdometer,
        label: 'Start odometer',
      }));

      let driver = null;
      if (driverId) {
        driver = await Driver.findByPk(driverId, { transaction: t });
        if (!driver || driver.status !== 'available') throw badRequest('Driver is not available');
      }

      const trip = await Trip.create({
        bookingId,
        driverId: driverId || null,
        startDateTime,
        startOdometer,
        journeyFrom,
        journeyTo,
        notes,
        status: 'ongoing',
      }, { transaction: t });

      if (driver) await driver.update({ status: 'on-trip' }, { transaction: t });
      await vehicle.update({ status: 'rented' }, { transaction: t });
      return trip;
    });

    const data = await Trip.findByPk(result.id, { include: TRIP_INCLUDE });
    res.status(201).json({ success: true, data, warnings });
  } catch (e) { next(e); }
};

exports.updateTrip = async (req, res, next) => {
  try {
    const warnings = new Set();
    const result = await sequelize.transaction(async (t) => {
      const trip = await Trip.findByPk(req.params.id, {
        include: [
          { model: Booking, as: 'booking' },
          { model: Driver,  as: 'driver'  },
        ],
        transaction: t,
      });
      if (!trip) throw badRequest('Trip not found', 404);

      const data = {};
      ['journeyFrom', 'journeyTo', 'notes', 'startDateTime', 'startOdometer'].forEach((key) => {
        if (req.body[key] !== undefined) data[key] = req.body[key];
      });

      const newEndOdometer = req.body.endOdometer !== undefined && req.body.endOdometer !== ''
        ? parseFloat(req.body.endOdometer)
        : null;
      const newStartOdometer = data.startOdometer !== undefined
        ? parseFloat(data.startOdometer)
        : parseFloat(trip.startOdometer);

      if (newEndOdometer !== null) {
        if (!Number.isFinite(newEndOdometer) || newEndOdometer <= newStartOdometer) {
          throw badRequest('End odometer must be greater than start odometer');
        }
        data.endOdometer = newEndOdometer;
      }

      const vehicleForOdometer = await Vehicle.findByPk(trip.booking.vehicleId, { transaction: t });
      const lastRecorded = vehicleForOdometer ? parseFloat(vehicleForOdometer.currentOdometer) || 0 : 0;
      const startOdometerChanged = data.startOdometer !== undefined
        && Number.isFinite(newStartOdometer)
        && newStartOdometer !== parseFloat(trip.startOdometer);
      if (startOdometerChanged) {
        checkOdometerReading({ reading: newStartOdometer, lastReading: lastRecorded, label: 'Start odometer' })
          .forEach((w) => warnings.add(w));
      }
      if (newEndOdometer !== null) {
        checkOdometerReading({
          reading: newEndOdometer,
          lastReading: lastRecorded > 0 ? lastRecorded : newStartOdometer,
          label: 'End odometer',
        }).forEach((w) => warnings.add(w));
      }

      // Reassigning the driver keeps availability flags consistent.
      if (req.body.driverId !== undefined && String(req.body.driverId) !== String(trip.driverId || '')) {
        const newDriverId = req.body.driverId || null;
        let newDriver = null;
        if (newDriverId) {
          newDriver = await Driver.findByPk(newDriverId, { transaction: t });
          if (!newDriver || (newDriver.status !== 'available' && newDriver.status !== 'on-trip')) {
            throw badRequest('Driver is not available');
          }
        }
        if (trip.driver) await trip.driver.update({ status: 'available' }, { transaction: t });
        if (newDriver) {
          data.driverId = newDriver.id;
          await newDriver.update({ status: trip.status === 'ongoing' ? 'on-trip' : 'available' }, { transaction: t });
        } else {
          data.driverId = null;
        }
      }

      if (trip.status === 'completed') {
        const endDateTime = req.body.endDateTime || trip.endDateTime;
        const endOdometer = newEndOdometer !== null ? newEndOdometer : parseFloat(trip.endOdometer);
        const distanceKm = endOdometer - newStartOdometer;
        const durationHours = (new Date(endDateTime) - new Date(data.startDateTime || trip.startDateTime)) / 3600000;
        const driver = data.driverId === undefined
          ? trip.driver
          : (data.driverId ? await Driver.findByPk(data.driverId, { transaction: t }) : null);

        data.endDateTime = endDateTime;
        data.endOdometer = endOdometer;
        data.distanceKm = distanceKm;
        data.durationHours = +durationHours.toFixed(2);
        data.earnings = calculateTripEarnings(trip.booking, { ...trip.toJSON(), ...data, distanceKm });
        if (driver) {
          const cost = calculateDriverCost({ ...trip.toJSON(), ...data, endDateTime }, driver);
          data.driverCost = cost.driverCost;
          data.overtimeHours = cost.overtimeHours;
        }
      }

      await trip.update(data, { transaction: t });
      return trip;
    });

    const data = await Trip.findByPk(result.id, { include: TRIP_INCLUDE });
    res.json({ success: true, data, warnings: [...warnings] });
  } catch (e) { next(e); }
};

exports.completeTrip = async (req, res, next) => {
  try {
    const warnings = new Set();
    const result = await sequelize.transaction(async (t) => {
      const trip = await Trip.findByPk(req.params.id, {
        include: [{ model: Booking, as: 'booking' }, { model: Driver, as: 'driver' }],
        transaction: t,
      });
      if (!trip) throw badRequest('Trip not found', 404);
      if (trip.status !== 'ongoing') throw badRequest('Trip is already completed');

      const endDateTime = req.body.endDateTime || new Date().toISOString();
      const endOdometer = parseFloat(req.body.endOdometer);
      if (!Number.isFinite(endOdometer) || endOdometer <= parseFloat(trip.startOdometer)) {
        throw badRequest('End odometer must be greater than start odometer');
      }

      const distanceKm = endOdometer - parseFloat(trip.startOdometer);
      const durationHours = (new Date(endDateTime) - new Date(trip.startDateTime)) / 3600000;
      if (!Number.isFinite(durationHours) || durationHours < 0) throw badRequest('End date/time is invalid');

      const earnings = calculateTripEarnings(trip.booking, {
        ...trip.toJSON(), distanceKm, endDateTime,
      });
      const { driverCost, overtimeHours } = trip.driver
        ? calculateDriverCost({ ...trip.toJSON(), endDateTime }, trip.driver)
        : { driverCost: 0, overtimeHours: 0 };

      await trip.update({
        endDateTime,
        endOdometer,
        distanceKm,
        durationHours: +durationHours.toFixed(2),
        earnings,
        driverCost,
        overtimeHours,
        status: 'completed',
        notes: req.body.notes || trip.notes,
      }, { transaction: t });

      const vehicle = await Vehicle.findByPk(trip.booking.vehicleId, { transaction: t });
      if (vehicle) {
        const current = parseFloat(vehicle.currentOdometer) || 0;
        checkOdometerReading({
          reading: endOdometer,
          lastReading: current > 0 ? current : parseFloat(trip.startOdometer),
          label: 'End odometer',
        }).forEach((w) => warnings.add(w));
        await vehicle.update({
          currentOdometer: Math.max(current, endOdometer),
          status: 'available',
        }, { transaction: t });
      }
      if (trip.driver) await trip.driver.update({ status: 'available' }, { transaction: t });

      if (driverCost > 0) {
        await Expense.create({
          vehicleId: trip.booking.vehicleId,
          tripId: trip.id,
          category: 'driver-payment',
          amount: driverCost,
          date: new Date(endDateTime).toISOString().split('T')[0],
          description: 'Driver payment — ' + trip.tripNumber,
        }, { transaction: t });
      }
      return trip;
    });

    const data = await Trip.findByPk(result.id, { include: TRIP_INCLUDE });
    res.json({ success: true, data, warnings: [...warnings] });
  } catch (e) { next(e); }
};

exports.deleteTrip = async (req, res, next) => {
  try {
    await sequelize.transaction(async (t) => {
      const trip = await Trip.findByPk(req.params.id, {
        include: [{ model: Booking, as: 'booking' }, { model: Driver, as: 'driver' }],
        transaction: t,
      });
      if (!trip) throw badRequest('Trip not found', 404);

      if (trip.status === 'ongoing') {
        await Vehicle.update({ status: 'available' }, {
          where: { id: trip.booking.vehicleId },
          transaction: t,
        });
        if (trip.driver) await trip.driver.update({ status: 'available' }, { transaction: t });
      }

      await Expense.destroy({ where: { tripId: trip.id }, transaction: t });
      await DamageLog.destroy({ where: { tripId: trip.id }, transaction: t });
      await trip.destroy({ transaction: t });
    });
    res.json({ success: true, message: 'Trip deleted' });
  } catch (e) { next(e); }
};
