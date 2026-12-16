const { Driver, Trip, sequelize } = require('../models');

const DRIVER_FIELDS = ['name', 'phone', 'licenseNumber', 'licenseExpiry', 'address', 'standardRate', 'overtimeRate', 'standardHours', 'status'];

const sanitize = (body) => {
  const data = {};
  DRIVER_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key] === '' ? null : body[key];
  });
  return data;
};

exports.getAllDrivers = async (req, res, next) => {
  try {
    const data = await Driver.findAll({ order: [['name', 'ASC']] });
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
};

exports.getDriverById = async (req, res, next) => {
  try {
    const data = await Driver.findByPk(req.params.id, {
      include: [{ model: Trip, as: 'trips', limit: 10, order: [['startDateTime', 'DESC']] }],
    });
    if (!data) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.createDriver = async (req, res, next) => {
  try {
    const data = await Driver.create(sanitize(req.body));
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
};

exports.updateDriver = async (req, res, next) => {
  try {
    const data = await Driver.findByPk(req.params.id);
    if (!data) return res.status(404).json({ success: false, message: 'Driver not found' });
    await data.update(sanitize(req.body));
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.deleteDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findByPk(req.params.id);
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    if (driver.status === 'on-trip') {
      return res.status(400).json({ success: false, message: 'Cannot delete a driver who is on a trip' });
    }

    await sequelize.transaction(async (t) => {
      // Keep trip history, but release the driver reference so the row can be removed.
      await Trip.update({ driverId: null }, { where: { driverId: driver.id }, transaction: t });
      await driver.destroy({ transaction: t });
    });
    res.json({ success: true, message: 'Driver deleted' });
  } catch (e) { next(e); }
};
