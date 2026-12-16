import { format, parseISO } from 'date-fns';

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

export const formatDate = (d) => {
  if (!d) return '—';
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'dd MMM yyyy'); } catch { return d; }
};

export const formatDateTime = (d) => {
  if (!d) return '—';
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'dd MMM yyyy, hh:mm a'); } catch { return d; }
};

export const formatTime = (d) => {
  if (!d) return '—';
  try { return format(typeof d === 'string' ? parseISO(d) : d, 'hh:mm a'); } catch { return d; }
};

export const formatKm = (v) => `${parseFloat(v || 0).toLocaleString('en-IN')} km`;

export const formatHrs = (h) => {
  const H = Math.floor(h || 0);
  const M = Math.round(((h || 0) - H) * 60);
  return `${H}h ${M}m`;
};

// Local date-time string suitable for <input type="datetime-local">
export const toDateTimeInput = (value = new Date()) => {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Convert the API's relative /uploads/... path into a URL the browser can open.
export const assetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const base = import.meta.env.VITE_API_URL || '/api';
  const origin = /^https?:\/\//i.test(base) ? base.replace(/\/api\/?$/i, '') : '';
  return origin + path;
};
