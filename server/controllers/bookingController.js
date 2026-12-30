const { Booking, Vehicle, Client, Trip, Expense, DamageLog, sequelize } = require('../models');

exports.getAllBookings = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status)    where.status    = req.query.status;
    if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
    if (req.query.clientId)  where.clientId  = req.query.clientId;
    const data = await Booking.findAll({
      where,
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Client,  as: 'client'  },
      ],
      order: [['startDate', 'DESC']],
    });
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const data = await Booking.findByPk(req.params.id, {
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Client,  as: 'client'  },
        { model: Trip,    as: 'trips'   },
      ],
    });
    if (!data) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.createBooking = async (req, res, next) => {
  try {
    const { vehicleId, clientId, rentalType, rate, startDate, endDate, status, advancePayment, notes } = req.body;
    if (!vehicleId || !clientId || !rentalType || rate === undefined || !startDate) {
      return res.status(400).json({ success: false, message: 'Vehicle, client, rental type, rate and start date are required' });
    }
    const data = await Booking.create({
      vehicleId, clientId, rentalType, rate, startDate,
      endDate: endDate || null,
      status: status || 'active',
      advancePayment: advancePayment || 0,
      notes,
    });
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
};

exports.updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Re-assigning a vehicle would move historical trip earnings to another car.
    if (req.body.vehicleId !== undefined && String(req.body.vehicleId) !== String(booking.vehicleId)) {
      const trips = await Trip.count({ where: { bookingId: booking.id } });
      if (trips > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot change the vehicle — this booking already has trips recorded',
        });
      }
    }

    const allowed = ['vehicleId', 'clientId', 'rentalType', 'rate', 'startDate', 'endDate', 'status', 'advancePayment', 'notes'];
    const data = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) data[key] = req.body[key]; });
    await booking.update(data);
    res.json({ success: true, data: booking });
  } catch (e) { next(e); }
};

exports.deleteBooking = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const booking = await Booking.findByPk(req.params.id, {
        include: [{ model: Trip, as: 'trips' }],
        transaction: t,
      });
      if (!booking) {
        const err = new Error('Booking not found');
        err.statusCode = 404;
        throw err;
      }
      if (booking.trips.some((trip) => trip.status === 'ongoing')) {
        const err = new Error('Cannot delete — this booking has an ongoing trip');
        err.statusCode = 400;
        throw err;
      }

      const tripIds = booking.trips.map((trip) => trip.id);
      if (tripIds.length) {
        await Expense.destroy({ where: { tripId: tripIds }, transaction: t });
        await DamageLog.destroy({ where: { tripId: tripIds }, transaction: t });
        await Trip.destroy({ where: { id: tripIds }, transaction: t });
      }
      await booking.destroy({ transaction: t });
      return booking;
    });
    res.json({ success: true, message: 'Booking deleted', data: result });
  } catch (e) { next(e); }
};
