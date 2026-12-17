const { ServiceReminder, Vehicle } = require('../models');
const {
  withReminderStatus,
  buildServiceReminderAlerts,
  toDateOnly,
} = require('../utils/fleetAlerts');

const badRequest = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const REMINDER_INCLUDE = [{
  model: Vehicle,
  as: 'vehicle',
  attributes: ['id', 'registrationNumber', 'model', 'currentOdometer', 'status'],
}];

function normalizeDueOdometer(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw badRequest('Due odometer must be a number of 0 or more');
  return +n.toFixed(2);
}

function normalizeDueDate(value) {
  if (value === undefined || value === null || value === '') return null;
  const str = String(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str) || Number.isNaN(new Date(`${str}T00:00:00Z`).getTime())) {
    throw badRequest('Due date must be a valid date');
  }
  return str;
}

function normalizeCompletedAt(value) {
  return value ? toDateOnly(value) : null;
}

exports.getAllReminders = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.vehicleId) {
      const vehicleId = parseInt(req.query.vehicleId, 10);
      if (Number.isFinite(vehicleId)) where.vehicleId = vehicleId;
    }
    const rows = await ServiceReminder.findAll({
      where,
      include: REMINDER_INCLUDE,
      order: [['isCompleted', 'ASC'], ['dueDate', 'ASC'], ['dueOdometer', 'ASC'], ['id', 'DESC']],
    });
    const data = rows.map(withReminderStatus);
    const alerts = buildServiceReminderAlerts(data);
    res.json({ success: true, count: data.length, alertsCount: alerts.length, data, alerts });
  } catch (e) { next(e); }
};

exports.getReminderAlerts = async (req, res, next) => {
  try {
    const rows = await ServiceReminder.findAll({
      where: { isCompleted: false },
      include: REMINDER_INCLUDE,
      order: [['dueDate', 'ASC'], ['dueOdometer', 'ASC'], ['id', 'DESC']],
    });
    const alerts = buildServiceReminderAlerts(rows.map((r) => r.toJSON()));
    res.json({ success: true, count: alerts.length, data: alerts });
  } catch (e) { next(e); }
};

exports.getReminderById = async (req, res, next) => {
  try {
    const row = await ServiceReminder.findByPk(req.params.id, { include: REMINDER_INCLUDE });
    if (!row) throw badRequest('Service reminder not found', 404);
    res.json({ success: true, data: withReminderStatus(row) });
  } catch (e) { next(e); }
};

exports.createReminder = async (req, res, next) => {
  try {
    const body = req.body || {};
    const vehicleId = parseInt(body.vehicleId, 10);
    if (!Number.isFinite(vehicleId)) throw badRequest('Vehicle is required');
    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) throw badRequest('Vehicle not found');
    const title = String(body.title || '').trim();
    if (!title) throw badRequest('Title is required');
    if (title.length > 120) throw badRequest('Title must be 120 characters or fewer');

    const dueDate = normalizeDueDate(body.dueDate);
    const dueOdometer = normalizeDueOdometer(body.dueOdometer);
    if (!dueDate && dueOdometer === null) {
      throw badRequest('Set a due date and/or a due odometer reading for the service reminder');
    }
    const notes = body.notes ? String(body.notes).trim().slice(0, 2000) : null;

    const row = await ServiceReminder.create({
      vehicleId, title, dueDate, dueOdometer, notes,
    });
    const data = await ServiceReminder.findByPk(row.id, { include: REMINDER_INCLUDE });
    res.status(201).json({ success: true, data: withReminderStatus(data) });
  } catch (e) { next(e); }
};

exports.updateReminder = async (req, res, next) => {
  try {
    const row = await ServiceReminder.findByPk(req.params.id);
    if (!row) throw badRequest('Service reminder not found', 404);
    const body = req.body || {};

    const vehicleId = body.vehicleId !== undefined ? parseInt(body.vehicleId, 10) : row.vehicleId;
    if (!Number.isFinite(vehicleId)) throw badRequest('Vehicle is required');
    if (body.vehicleId !== undefined) {
      const vehicle = await Vehicle.findByPk(vehicleId);
      if (!vehicle) throw badRequest('Vehicle not found');
    }
    const title = body.title !== undefined ? String(body.title || '').trim() : row.title;
    if (!title) throw badRequest('Title is required');
    if (title.length > 120) throw badRequest('Title must be 120 characters or fewer');

    const dueDate = body.dueDate !== undefined ? normalizeDueDate(body.dueDate) : toDateOnly(row.dueDate);
    const dueOdometer = body.dueOdometer !== undefined ? normalizeDueOdometer(body.dueOdometer) : (row.dueOdometer === null ? null : Number(row.dueOdometer));
    if (!dueDate && (dueOdometer === null || dueOdometer === undefined)) {
      throw badRequest('Set a due date and/or a due odometer reading for the service reminder');
    }

    const isCompleted = body.isCompleted !== undefined ? Boolean(body.isCompleted) : row.isCompleted;
    const completedAt = body.isCompleted !== undefined
      ? (isCompleted ? normalizeCompletedAt(new Date()) : null)
      : row.completedAt;

    await row.update({
      vehicleId,
      title,
      dueDate,
      dueOdometer,
      notes: body.notes !== undefined
        ? (body.notes ? String(body.notes).trim().slice(0, 2000) : null)
        : row.notes,
      isCompleted,
      completedAt,
    });
    const data = await ServiceReminder.findByPk(row.id, { include: REMINDER_INCLUDE });
    res.json({ success: true, data: withReminderStatus(data) });
  } catch (e) { next(e); }
};

exports.deleteReminder = async (req, res, next) => {
  try {
    const row = await ServiceReminder.findByPk(req.params.id);
    if (!row) throw badRequest('Service reminder not found', 404);
    await row.destroy();
    res.json({ success: true, message: 'Service reminder deleted' });
  } catch (e) { next(e); }
};
