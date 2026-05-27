const { Vehicle, EMIPayment, Booking, sequelize } = require('../models');
const { calculateEMI, calculateVehicleProfitability } = require('../utils/calculations');
const { QueryTypes } = require('sequelize');

exports.getAllVehicles = async (req, res, next) => {
  try {
    const rows = await Vehicle.findAll({ order: [['model','ASC']] });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getVehicleById = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id, {
      include: [{ model: EMIPayment, as: 'emiPayments', order: [['installmentNumber','ASC']] }],
    });
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data: v });
  } catch (e) { next(e); }
};

exports.createVehicle = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const data = { ...req.body };
      if (data.hasEmi) data.emiMonthlyInstallment = calculateEMI(data.emiLoanAmount, data.emiInterestRate, data.emiTenureMonths);
      const vehicle = await Vehicle.create(data, { transaction: t });
      if (vehicle.hasEmi) {
        const rows = [];
        for (let i = 1; i <= vehicle.emiTenureMonths; i++) {
          const d = new Date(vehicle.emiStartDate);
          d.setMonth(d.getMonth() + i - 1);
          rows.push({ vehicleId: vehicle.id, installmentNumber: i, amount: vehicle.emiMonthlyInstallment, dueDate: d.toISOString().split('T')[0] });
        }
        await EMIPayment.bulkCreate(rows, { transaction: t });
      }
      return vehicle;
    });
    res.status(201).json({ success: true, data: result });
  } catch (e) { next(e); }
};

exports.updateVehicle = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id);
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    await v.update(req.body);
    res.json({ success: true, data: v });
  } catch (e) { next(e); }
};

exports.deleteVehicle = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id);
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    const active = await Booking.findOne({ where: { vehicleId: req.params.id, status: 'active' } });
    if (active) return res.status(400).json({ success: false, message: 'Cannot delete — active bookings exist' });
    await v.destroy();
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (e) { next(e); }
};

exports.getVehicleProfitability = async (req, res, next) => {
  try {
    const rows = await sequelize.query(`
      SELECT v.id, v.model, v."registrationNumber", v.status,
        COALESCE(SUM(t.earnings),0)  AS "totalEarnings",
        COALESCE(SUM(e.amount),0)    AS "totalExpenses",
        COALESCE(SUM(CASE WHEN ep.status='paid' THEN ep.amount ELSE 0 END),0) AS "emiPaid"
      FROM vehicles v
      LEFT JOIN bookings b   ON b."vehicleId" = v.id
      LEFT JOIN trips t      ON t."bookingId" = b.id AND t.status='completed'
      LEFT JOIN expenses e   ON e."vehicleId" = v.id
      LEFT JOIN emi_payments ep ON ep."vehicleId" = v.id
      GROUP BY v.id ORDER BY v.model
    `, { type: QueryTypes.SELECT });
    const data = rows.map(r => ({ ...r, ...calculateVehicleProfitability(+r.totalEarnings, +r.totalExpenses, +r.emiPaid) }));
    res.json({ success: true, data });
  } catch (e) { next(e); }
};
