const { EMIPayment, Vehicle } = require('../models');

const parseAmount = (value) => {
  if (value === undefined) return undefined;
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : undefined;
};

exports.getAllEMI = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
    if (req.query.status)    where.status    = req.query.status;

    const data = await EMIPayment.findAll({
      where,
      include: [{ model: Vehicle, as: 'vehicle' }],
      order: [['dueDate', 'ASC']],
    });
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
};

exports.getEMIById = async (req, res, next) => {
  try {
    const data = await EMIPayment.findByPk(req.params.id, {
      include: [{ model: Vehicle, as: 'vehicle' }],
    });
    if (!data) return res.status(404).json({ success: false, message: 'EMI payment not found' });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.getByVehicle = async (req, res, next) => {
  try {
    const data = await EMIPayment.findAll({
      where: { vehicleId: req.params.vehicleId },
      include: [{ model: Vehicle, as: 'vehicle' }],
      order: [['installmentNumber', 'ASC']],
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.createEMI = async (req, res, next) => {
  try {
    const { vehicleId, installmentNumber, amount, dueDate, paidDate, transactionId } = req.body;
    if (!vehicleId || installmentNumber === undefined || amount === undefined || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle, installment number, amount and due date are required',
      });
    }

    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) return res.status(400).json({ success: false, message: 'Vehicle not found' });

    const data = await EMIPayment.create({
      vehicleId,
      installmentNumber,
      amount: parseAmount(amount),
      dueDate,
      paidDate: paidDate || null,
      status: paidDate ? 'paid' : (req.body.status || 'pending'),
      transactionId: transactionId || null,
    });
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
};

exports.updateEMI = async (req, res, next) => {
  try {
    const payment = await EMIPayment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'EMI payment not found' });

    const data = {};
    ['vehicleId', 'installmentNumber', 'dueDate', 'paidDate', 'transactionId'].forEach((key) => {
      if (req.body[key] !== undefined) data[key] = req.body[key] || null;
    });
    if (req.body.amount !== undefined) data.amount = parseAmount(req.body.amount);
    if (req.body.status !== undefined) data.status = req.body.status;
    if (data.paidDate) data.status = 'paid';

    await payment.update(data);
    res.json({ success: true, data: payment });
  } catch (e) { next(e); }
};

exports.markPaid = async (req, res, next) => {
  try {
    const payment = await EMIPayment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'EMI payment not found' });
    await payment.update({
      paidDate: req.body.paidDate || new Date().toISOString().split('T')[0],
      transactionId: req.body.transactionId || payment.transactionId,
      status: 'paid',
    });
    res.json({ success: true, data: payment });
  } catch (e) { next(e); }
};

exports.deleteEMI = async (req, res, next) => {
  try {
    const payment = await EMIPayment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'EMI payment not found' });
    await payment.destroy();
    res.json({ success: true, message: 'EMI payment deleted' });
  } catch (e) { next(e); }
};
