const { Op } = require('sequelize');
const { Trip, Expense, Booking, Vehicle, Client, Driver } = require('../models');
const { buildXlsx } = require('../utils/xlsx');

const EXPENSE_CATEGORY_LABELS = {
  fuel: 'Fuel',
  servicing: 'Servicing',
  repair: 'Repair',
  insurance: 'Insurance',
  'driver-payment': 'Driver Payment',
  tyre: 'Tyre',
  emi: 'EMI',
  other: 'Other',
};

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatDateTimeCell(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function numberOrBlank(value) {
  if (value === null || value === undefined || value === '') return '';
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : '';
}

function sendWorkbook(res, filename, sheetName, headers, rows) {
  const buffer = buildXlsx(sheetName, headers, rows);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('Cache-Control', 'no-store');
  res.send(buffer);
}

function todayStamp() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function applyDateRange(where, field, from, to) {
  if (!from && !to) return;
  where[field] = {};
  if (from) {
    const start = new Date(`${String(from).slice(0, 10)}T00:00:00`);
    if (!Number.isNaN(start.getTime())) where[field][Op.gte] = start;
  }
  if (to) {
    const end = new Date(`${String(to).slice(0, 10)}T23:59:59.999`);
    if (!Number.isNaN(end.getTime())) where[field][Op.lte] = end;
  }
}

exports.exportTrips = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = String(req.query.status);
    applyDateRange(where, 'startDateTime', req.query.from, req.query.to);

    const bookingWhere = {};
    if (req.query.vehicleId) bookingWhere.vehicleId = req.query.vehicleId;
    if (req.query.clientId) bookingWhere.clientId = req.query.clientId;

    const trips = await Trip.findAll({
      where,
      include: [
        {
          model: Booking,
          as: 'booking',
          where: Object.keys(bookingWhere).length ? bookingWhere : undefined,
          required: Object.keys(bookingWhere).length > 0,
          include: [
            { model: Vehicle, as: 'vehicle', attributes: ['id', 'registrationNumber', 'model'] },
            { model: Client, as: 'client', attributes: ['id', 'name'] },
          ],
        },
        { model: Driver, as: 'driver', attributes: ['id', 'name'] },
      ],
      order: [['startDateTime', 'DESC'], ['id', 'DESC']],
    });

    const headers = [
      'Trip No', 'Booking No', 'Vehicle Reg', 'Vehicle Model', 'Client', 'Driver',
      'Journey From', 'Journey To', 'Start', 'End', 'Start Odometer (km)', 'End Odometer (km)',
      'Distance (km)', 'Duration (hrs)', 'Overtime (hrs)', 'Earnings (INR)', 'Driver Cost (INR)',
      'Status', 'Notes',
    ];
    const rows = trips.map((trip) => {
      const plain = trip.toJSON();
      return [
        plain.tripNumber || '',
        plain.booking?.bookingNumber || '',
        plain.booking?.vehicle?.registrationNumber || '',
        plain.booking?.vehicle?.model || '',
        plain.booking?.client?.name || '',
        plain.driver?.name || '',
        plain.journeyFrom || '',
        plain.journeyTo || '',
        formatDateTimeCell(plain.startDateTime),
        formatDateTimeCell(plain.endDateTime),
        numberOrBlank(plain.startOdometer),
        numberOrBlank(plain.endOdometer),
        numberOrBlank(plain.distanceKm),
        numberOrBlank(plain.durationHours),
        numberOrBlank(plain.overtimeHours),
        numberOrBlank(plain.earnings),
        numberOrBlank(plain.driverCost),
        plain.status || '',
        plain.notes || '',
      ];
    });

    sendWorkbook(res, `vc2-trips-${todayStamp()}.xlsx`, 'Trips', headers, rows);
  } catch (e) { next(e); }
};

exports.exportExpenses = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
    if (req.query.category) where.category = String(req.query.category);
    if (req.query.from || req.query.to) {
      where.date = {};
      if (req.query.from) where.date[Op.gte] = String(req.query.from).slice(0, 10);
      if (req.query.to) where.date[Op.lte] = String(req.query.to).slice(0, 10);
    }

    const expenses = await Expense.findAll({
      where,
      include: [
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'registrationNumber', 'model'] },
        { model: Trip, as: 'trip', attributes: ['id', 'tripNumber'] },
      ],
      order: [['date', 'DESC'], ['id', 'DESC']],
    });

    const headers = [
      'Expense ID', 'Date', 'Vehicle Reg', 'Vehicle Model', 'Trip No', 'Category', 'Amount (INR)',
      'Fuel Litres', 'Fuel Price/L (INR)', 'Vendor', 'Invoice No', 'Description',
    ];
    const rows = expenses.map((expense) => {
      const plain = expense.toJSON();
      return [
        plain.id,
        plain.date || '',
        plain.vehicle?.registrationNumber || '',
        plain.vehicle?.model || '',
        plain.trip?.tripNumber || '',
        EXPENSE_CATEGORY_LABELS[plain.category] || plain.category || '',
        numberOrBlank(plain.amount),
        numberOrBlank(plain.fuelLitres),
        numberOrBlank(plain.fuelPricePerLitre),
        plain.vendor || '',
        plain.invoiceNumber || '',
        plain.description || '',
      ];
    });

    sendWorkbook(res, `vc2-expenses-${todayStamp()}.xlsx`, 'Expenses', headers, rows);
  } catch (e) { next(e); }
};
