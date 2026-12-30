const { Vehicle, EMIPayment, Booking, sequelize } = require('../models');
const { calculateEMI, calculateVehicleProfitability } = require('../utils/calculations');
const { QueryTypes } = require('sequelize');
const { buildDocumentAlerts, DEFAULT_DOCUMENT_WINDOW_DAYS } = require('../utils/fleetAlerts');
const { checkOdometerReading } = require('../utils/odometer');

const VEHICLE_FIELDS = [
  'registrationNumber', 'model', 'year', 'color', 'seatingCapacity', 'fuelType',
  'purchaseDate', 'purchasePrice', 'currentOdometer', 'status', 'notes',
  'insuranceExpiry', 'pucExpiry', 'fitnessExpiry', 'permitExpiry',
  'hasEmi', 'emiLoanAmount', 'emiInterestRate', 'emiTenureMonths', 'emiStartDate',
  'emiPaidInstallments',
];

const EMI_KEYS = ['hasEmi', 'emiLoanAmount', 'emiInterestRate', 'emiTenureMonths', 'emiStartDate'];

const pick = (body) => {
  const data = {};
  VEHICLE_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key] === '' ? null : body[key];
  });
  return data;
};

const buildEMISchedule = (vehicle) => {
  const rows = [];
  for (let i = 1; i <= Number(vehicle.emiTenureMonths); i++) {
    const d = new Date(vehicle.emiStartDate);
    d.setMonth(d.getMonth() + i - 1);
    rows.push({
      vehicleId: vehicle.id,
      installmentNumber: i,
      amount: vehicle.emiMonthlyInstallment,
      dueDate: d.toISOString().split('T')[0],
    });
  }
  return rows;
};

exports.getAllVehicles = async (req, res, next) => {
  try {
    const rows = await Vehicle.findAll({ order: [['model','ASC']] });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getDocumentAlerts = async (req, res, next) => {
  try {
    const parsedDays = parseInt(req.query.days, 10);
    const days = Number.isFinite(parsedDays)
      ? Math.min(365, Math.max(1, parsedDays))
      : DEFAULT_DOCUMENT_WINDOW_DAYS;
    const vehicles = await Vehicle.findAll({ order: [['model', 'ASC']] });
    const alerts = buildDocumentAlerts(vehicles.map((v) => v.toJSON()), days);
    res.json({ success: true, windowDays: days, count: alerts.length, data: alerts });
  } catch (e) { next(e); }
};

exports.getVehicleById = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id, {
      include: [{ model: EMIPayment, as: 'emiPayments' }],
      order: [[{ model: EMIPayment, as: 'emiPayments' }, 'installmentNumber', 'ASC']],
    });
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data: v });
  } catch (e) { next(e); }
};

exports.createVehicle = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const data = pick(req.body);
      if (data.hasEmi) data.emiMonthlyInstallment = calculateEMI(data.emiLoanAmount, data.emiInterestRate, data.emiTenureMonths);
      const vehicle = await Vehicle.create(data, { transaction: t });
      if (vehicle.hasEmi) {
        await EMIPayment.bulkCreate(buildEMISchedule(vehicle), { transaction: t });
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

    const data = pick(req.body);
    const touchesEmi = EMI_KEYS.some((key) => data[key] !== undefined);
    const warnings = [];
    if (data.currentOdometer !== undefined && data.currentOdometer !== null && data.currentOdometer !== '') {
      warnings.push(...new Set([
        ...checkOdometerReading({ reading: data.currentOdometer, lastReading: v.currentOdometer, label: 'Vehicle odometer' }),
      ]));
    }

    const result = await sequelize.transaction(async (t) => {
      if (touchesEmi) {
        const paidCount = await EMIPayment.count({
          where: { vehicleId: v.id, status: 'paid' },
          transaction: t,
        });

        if (paidCount > 0) {
          const termsChanged = ['emiLoanAmount', 'emiInterestRate', 'emiTenureMonths', 'emiStartDate']
            .some((key) => data[key] !== undefined && String(data[key]) !== String(v[key] ?? ''));
          const disablingWithHistory = data.hasEmi === false || data.hasEmi === 'false';
          if (termsChanged || disablingWithHistory) {
            const err = new Error('EMI terms cannot be changed after installments have been paid');
            err.statusCode = 400;
            throw err;
          }
        } else {
          // No payments yet — safe to rebuild the whole schedule from the new terms.
          await EMIPayment.destroy({ where: { vehicleId: v.id }, transaction: t });
          const willHaveEmi = data.hasEmi === undefined
            ? Boolean(v.hasEmi)
            : (data.hasEmi === true || data.hasEmi === 'true');
          if (willHaveEmi) {
            const merged = { ...v.toJSON(), ...data };
            if (!merged.emiLoanAmount || !merged.emiInterestRate || !merged.emiTenureMonths || !merged.emiStartDate) {
              const err = new Error('Loan amount, interest rate, tenure and start date are required for EMI vehicles');
              err.statusCode = 400;
              throw err;
            }
            data.emiMonthlyInstallment = calculateEMI(merged.emiLoanAmount, merged.emiInterestRate, merged.emiTenureMonths);
            await v.update(data, { transaction: t });
            await EMIPayment.bulkCreate(buildEMISchedule(v), { transaction: t });
            return v;
          }
        }
      }

      await v.update(data, { transaction: t });
      return v;
    });

    res.json({ success: true, data: result, warnings });
  } catch (e) { next(e); }
};

exports.deleteVehicle = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id);
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    const bookings = await Booking.count({ where: { vehicleId: v.id } });
    if (bookings > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete — ${bookings} booking(s) reference this vehicle. Delete the bookings first.`,
      });
    }
    await v.destroy();
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (e) { next(e); }
};

exports.getVehicleProfitability = async (req, res, next) => {
  try {
    const rows = await sequelize.query(`
      WITH earn_agg AS (
        SELECT b."vehicleId" AS vehicle_id, SUM(t.earnings) AS total_earnings
        FROM trips t
        JOIN bookings b ON b.id = t."bookingId"
        WHERE t.status = 'completed'
        GROUP BY b."vehicleId"
      ),
      exp_agg AS (
        SELECT "vehicleId" AS vehicle_id, SUM(amount) AS total_expenses
        FROM expenses
        GROUP BY "vehicleId"
      ),
      emi_agg AS (
        SELECT "vehicleId" AS vehicle_id,
               SUM(CASE WHEN status='paid' THEN amount ELSE 0 END) AS emi_paid
        FROM emi_payments
        GROUP BY "vehicleId"
      )
      SELECT v.id, v.model, v."registrationNumber", v.status,
        COALESCE(ea.total_earnings,0) AS "totalEarnings",
        COALESCE(xa.total_expenses,0) AS "totalExpenses",
        COALESCE(ma.emi_paid,0)       AS "emiPaid"
      FROM vehicles v
      LEFT JOIN earn_agg ea ON ea.vehicle_id = v.id
      LEFT JOIN exp_agg  xa ON xa.vehicle_id = v.id
      LEFT JOIN emi_agg  ma ON ma.vehicle_id = v.id
      ORDER BY v.model
    `, { type: QueryTypes.SELECT });
    const data = rows.map(r => ({ ...r, ...calculateVehicleProfitability(+r.totalEarnings, +r.totalExpenses, +r.emiPaid) }));
    res.json({ success: true, data });
  } catch (e) { next(e); }
};
