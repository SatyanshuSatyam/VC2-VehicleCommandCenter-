const { ClientPayment, Client, Booking, sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

const badRequest = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

function parseAmount(value, label, { required = false, fallback = 0 } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) throw badRequest(`${label} is required`);
    return fallback;
  }
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw badRequest(`${label} must be a number of 0 or more`);
  return +n.toFixed(2);
}

function normalizeDate(value, label) {
  if (!value) throw badRequest(`${label} is required`);
  const str = String(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str) || Number.isNaN(new Date(`${str}T00:00:00Z`).getTime())) {
    throw badRequest(`${label} must be a valid date`);
  }
  return str;
}

const PAYMENT_INCLUDE = [
  { model: Client, as: 'client', attributes: ['id', 'name', 'phone', 'email'] },
  { model: Booking, as: 'booking', attributes: ['id', 'bookingNumber', 'status'] },
];

exports.getAllPayments = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.clientId) {
      const clientId = parseInt(req.query.clientId, 10);
      if (Number.isFinite(clientId)) where.clientId = clientId;
    }
    if (req.query.from || req.query.to) {
      const { Op } = require('sequelize');
      where.date = {};
      if (req.query.from) where.date[Op.gte] = String(req.query.from).slice(0, 10);
      if (req.query.to) where.date[Op.lte] = String(req.query.to).slice(0, 10);
    }
    const rows = await ClientPayment.findAll({
      where,
      include: PAYMENT_INCLUDE,
      order: [['date', 'DESC'], ['id', 'DESC']],
    });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getPaymentSummary = async (req, res, next) => {
  try {
    const rows = await sequelize.query(`
      SELECT
        c.id AS "clientId",
        c.name AS "clientName",
        c.phone AS "phone",
        c.email AS "email",
        COALESCE(SUM(p."amountBilled"), 0)::float AS "totalBilled",
        COALESCE(SUM(p."amountReceived"), 0)::float AS "totalReceived",
        COALESCE(SUM(p."amountBilled" - p."amountReceived"), 0)::float AS "totalPending",
        COUNT(p.id)::int AS "paymentCount"
      FROM clients c
      LEFT JOIN client_payments p ON p."clientId" = c.id
      GROUP BY c.id, c.name, c.phone, c.email
      ORDER BY "totalPending" DESC, c.name ASC
    `, { type: QueryTypes.SELECT });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getPaymentById = async (req, res, next) => {
  try {
    const row = await ClientPayment.findByPk(req.params.id, { include: PAYMENT_INCLUDE });
    if (!row) throw badRequest('Payment entry not found', 404);
    res.json({ success: true, data: row });
  } catch (e) { next(e); }
};

async function validateReferences({ clientId, bookingId }) {
  const client = await Client.findByPk(clientId);
  if (!client) throw badRequest('Client not found');
  if (bookingId !== null && bookingId !== undefined && bookingId !== '') {
    const parsedBookingId = parseInt(bookingId, 10);
    if (!Number.isFinite(parsedBookingId)) throw badRequest('Booking id is invalid');
    const booking = await Booking.findByPk(parsedBookingId);
    if (!booking) throw badRequest('Booking not found');
    if (Number(booking.clientId) !== Number(clientId)) throw badRequest('Booking does not belong to the selected client');
    return parsedBookingId;
  }
  return null;
}

exports.createPayment = async (req, res, next) => {
  try {
    const body = req.body || {};
    const clientId = parseInt(body.clientId, 10);
    if (!Number.isFinite(clientId)) throw badRequest('Client is required');
    const bookingId = await validateReferences({ clientId, bookingId: body.bookingId });

    const amountBilled = parseAmount(body.amountBilled, 'Amount billed', { required: true });
    const amountReceived = parseAmount(body.amountReceived, 'Amount received', { fallback: 0 });
    if (amountReceived > amountBilled) throw badRequest('Amount received cannot be more than amount billed');
    const date = normalizeDate(body.date, 'Date');
    const invoiceNumber = body.invoiceNumber ? String(body.invoiceNumber).trim().slice(0, 50) : null;
    const notes = body.notes ? String(body.notes).trim().slice(0, 2000) : null;

    const row = await ClientPayment.create({
      clientId, bookingId, invoiceNumber, amountBilled, amountReceived, date, notes,
    });
    const data = await ClientPayment.findByPk(row.id, { include: PAYMENT_INCLUDE });
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
};

exports.updatePayment = async (req, res, next) => {
  try {
    const row = await ClientPayment.findByPk(req.params.id);
    if (!row) throw badRequest('Payment entry not found', 404);
    const body = req.body || {};

    const clientId = body.clientId !== undefined ? parseInt(body.clientId, 10) : row.clientId;
    if (!Number.isFinite(clientId)) throw badRequest('Client is required');
    const bookingIdInput = body.bookingId !== undefined ? body.bookingId : row.bookingId;
    const bookingId = await validateReferences({ clientId, bookingId: bookingIdInput });

    const amountBilled = body.amountBilled !== undefined
      ? parseAmount(body.amountBilled, 'Amount billed', { required: true })
      : parseAmount(row.amountBilled, 'Amount billed', { required: true });
    const amountReceived = body.amountReceived !== undefined
      ? parseAmount(body.amountReceived, 'Amount received', { fallback: 0 })
      : parseAmount(row.amountReceived, 'Amount received', { fallback: 0 });
    if (amountReceived > amountBilled) throw badRequest('Amount received cannot be more than amount billed');
    const date = body.date !== undefined ? normalizeDate(body.date, 'Date') : row.date;

    await row.update({
      clientId,
      bookingId,
      invoiceNumber: body.invoiceNumber !== undefined
        ? (body.invoiceNumber ? String(body.invoiceNumber).trim().slice(0, 50) : null)
        : row.invoiceNumber,
      amountBilled,
      amountReceived,
      date,
      notes: body.notes !== undefined
        ? (body.notes ? String(body.notes).trim().slice(0, 2000) : null)
        : row.notes,
    });
    const data = await ClientPayment.findByPk(row.id, { include: PAYMENT_INCLUDE });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.deletePayment = async (req, res, next) => {
  try {
    const row = await ClientPayment.findByPk(req.params.id);
    if (!row) throw badRequest('Payment entry not found', 404);
    await row.destroy();
    res.json({ success: true, message: 'Payment entry deleted' });
  } catch (e) { next(e); }
};
