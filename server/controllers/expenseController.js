const { Expense, Vehicle, Trip } = require('../models');
const {
  persistUpload,
  removeUploadedFile,
  deleteStoredFile,
} = require('../utils/fileStorage');

const EXPENSE_FIELDS = [
  'vehicleId', 'tripId', 'category', 'amount', 'fuelLitres', 'fuelPricePerLitre',
  'date', 'description', 'invoiceNumber', 'vendor',
];

const sanitize = (body) => {
  const data = {};
  EXPENSE_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key] === '' ? null : body[key];
  });
  return data;
};

exports.getAllExpenses = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
    if (req.query.category)  where.category  = req.query.category;
    if (req.query.tripId)    where.tripId    = req.query.tripId;
    const rows = await Expense.findAll({
      where,
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Trip,    as: 'trip'    },
      ],
      order: [['date', 'DESC']],
    });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getExpenseById = async (req, res, next) => {
  try {
    const row = await Expense.findByPk(req.params.id, {
      include: [{ model: Vehicle, as: 'vehicle' }, { model: Trip, as: 'trip' }],
    });
    if (!row) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, data: row });
  } catch (e) { next(e); }
};

exports.createExpense = async (req, res, next) => {
  let stored = null;
  try {
    const data = sanitize(req.body);
    if (!data.vehicleId || !data.category || data.amount === undefined || !data.date || !data.description) {
      await removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: 'Vehicle, category, amount, date and description are required',
      });
    }
    if (req.file) {
      stored = await persistUpload(req.file);
      data.receiptUrl = stored.url;
    }
    const row = await Expense.create(data);
    res.status(201).json({ success: true, data: row });
  } catch (e) {
    if (stored) await deleteStoredFile(stored.url);
    else await removeUploadedFile(req.file);
    next(e);
  }
};

exports.updateExpense = async (req, res, next) => {
  let stored = null;
  try {
    const row = await Expense.findByPk(req.params.id);
    if (!row) {
      await removeUploadedFile(req.file);
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    const data = sanitize(req.body);
    if (req.file) {
      stored = await persistUpload(req.file);
      data.receiptUrl = stored.url;
    }
    await row.update(data);
    res.json({ success: true, data: row });
  } catch (e) {
    if (stored) await deleteStoredFile(stored.url);
    else await removeUploadedFile(req.file);
    next(e);
  }
};

exports.deleteExpense = async (req, res, next) => {
  try {
    const row = await Expense.findByPk(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Expense not found' });
    await row.destroy();
    res.json({ success: true, message: 'Expense deleted' });
  } catch (e) { next(e); }
};
