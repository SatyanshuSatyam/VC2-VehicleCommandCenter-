/**
 * Computes alerts for vehicle document expiries and service reminders.
 */

const DOCUMENT_TYPES = [
  { field: 'insuranceExpiry', key: 'insurance', label: 'Insurance' },
  { field: 'pucExpiry', key: 'puc', label: 'PUC' },
  { field: 'fitnessExpiry', key: 'fitness', label: 'Fitness' },
  { field: 'permitExpiry', key: 'permit', label: 'Permit' },
];

const DEFAULT_DOCUMENT_WINDOW_DAYS = 30;
const SERVICE_DATE_WINDOW_DAYS = 30;
const SERVICE_ODOMETER_WINDOW_KM = 500;

function toDateOnly(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function todayUtcMs() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDateOnlyMs(dateStr) {
  const [y, m, d] = String(dateStr).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  return Date.UTC(y, m - 1, d);
}

function daysUntil(dateStr) {
  const target = parseDateOnlyMs(dateStr);
  if (target === null) return null;
  return Math.round((target - todayUtcMs()) / 86400000);
}

function buildDocumentAlerts(vehicles = [], windowDays = DEFAULT_DOCUMENT_WINDOW_DAYS) {
  const alerts = [];
  for (const vehicle of vehicles) {
    for (const doc of DOCUMENT_TYPES) {
      const expiryDate = toDateOnly(vehicle[doc.field]);
      if (!expiryDate) continue;
      const daysLeft = daysUntil(expiryDate);
      if (daysLeft === null) continue;
      if (daysLeft > windowDays) continue;
      alerts.push({
        vehicleId: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        model: vehicle.model,
        documentType: doc.key,
        label: doc.label,
        field: doc.field,
        expiryDate,
        daysLeft,
        status: daysLeft < 0 ? 'expired' : 'expiring',
      });
    }
  }
  return alerts.sort((a, b) => a.daysLeft - b.daysLeft || String(a.registrationNumber).localeCompare(String(b.registrationNumber)));
}

function evaluateServiceReminder(reminder, options = {}) {
  const dateWindowDays = options.dateWindowDays ?? SERVICE_DATE_WINDOW_DAYS;
  const odometerWindowKm = options.odometerWindowKm ?? SERVICE_ODOMETER_WINDOW_KM;

  const dueDate = toDateOnly(reminder.dueDate);
  const dueOdometer = reminder.dueOdometer !== null && reminder.dueOdometer !== undefined && reminder.dueOdometer !== ''
    ? parseFloat(reminder.dueOdometer)
    : null;
  const currentOdometer = reminder.vehicle && reminder.vehicle.currentOdometer !== undefined
    ? parseFloat(reminder.vehicle.currentOdometer)
    : null;

  const daysLeft = dueDate ? daysUntil(dueDate) : null;
  const kmLeft = dueOdometer !== null && Number.isFinite(dueOdometer) && currentOdometer !== null && Number.isFinite(currentOdometer)
    ? +(dueOdometer - currentOdometer).toFixed(2)
    : null;

  let status = 'upcoming';
  if (reminder.isCompleted) {
    status = 'completed';
  } else {
    const overdue = (daysLeft !== null && daysLeft < 0) || (kmLeft !== null && kmLeft <= 0);
    const dueSoon = (daysLeft !== null && daysLeft <= dateWindowDays) || (kmLeft !== null && kmLeft <= odometerWindowKm);
    if (overdue) status = 'overdue';
    else if (dueSoon) status = 'due-soon';
  }

  return { daysLeft, kmLeft, reminderStatus: status };
}

function withReminderStatus(reminder) {
  const plain = typeof reminder.toJSON === 'function' ? reminder.toJSON() : { ...reminder };
  return { ...plain, ...evaluateServiceReminder(plain) };
}

function buildServiceReminderAlerts(reminders = []) {
  return reminders
    .map(withReminderStatus)
    .filter((r) => !r.isCompleted && (r.reminderStatus === 'overdue' || r.reminderStatus === 'due-soon'))
    .sort((a, b) => {
      const rank = { overdue: 0, 'due-soon': 1 };
      const diff = (rank[a.reminderStatus] ?? 2) - (rank[b.reminderStatus] ?? 2);
      if (diff !== 0) return diff;
      const aDays = a.daysLeft ?? 9999;
      const bDays = b.daysLeft ?? 9999;
      if (aDays !== bDays) return aDays - bDays;
      const aKm = a.kmLeft ?? 999999;
      const bKm = b.kmLeft ?? 999999;
      return aKm - bKm;
    });
}

module.exports = {
  DOCUMENT_TYPES,
  DEFAULT_DOCUMENT_WINDOW_DAYS,
  SERVICE_DATE_WINDOW_DAYS,
  SERVICE_ODOMETER_WINDOW_KM,
  toDateOnly,
  daysUntil,
  buildDocumentAlerts,
  evaluateServiceReminder,
  withReminderStatus,
  buildServiceReminderAlerts,
};
