const { Expense, Vehicle } = require('../models');

exports.getAllExpenses = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
    if (req.query.category)  where.category  = req.query.category;
    const rows = await Expense.findAll({ where, include: [{ model: Vehicle, as: 'vehicle' }], order: [['date','DESC']] });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};
exports.createExpense = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) data.receiptUrl = '/uploads/' + req.file.filename;
    const row = await Expense.create(data);
    res.status(201).json({ success: true, data: row });
  } catch (e) { next(e); }
};
exports.updateExpense = async (req, res, next) => {
  try {
    const row = await Expense.findByPk(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Expense not found' });
    await row.update(req.body);
    res.json({ success: true, data: row });
  } catch (e) { next(e); }
};
exports.deleteExpense = async (req, res, next) => {
  try {
    const row = await Expense.findByPk(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Expense not found' });
    await row.destroy();
    res.json({ success: true, message: 'Expense deleted' });
  } catch (e) { next(e); }
};
