import { format, parseISO } from 'date-fns';

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(n||0);

export const formatDate = (d) => {
  if (!d) return '—';
  try { return format(typeof d==='string' ? parseISO(d) : d, 'dd MMM yyyy'); } catch { return d; }
};
export const formatDateTime = (d) => {
  if (!d) return '—';
  try { return format(typeof d==='string' ? parseISO(d) : d, 'dd MMM yyyy, hh:mm a'); } catch { return d; }
};
export const formatTime = (d) => {
  if (!d) return '—';
  try { return format(typeof d==='string' ? parseISO(d) : d, 'hh:mm a'); } catch { return d; }
};
export const formatKm  = (v) => `${parseFloat(v||0).toLocaleString('en-IN')} km`;
export const formatHrs = (h) => { const H=Math.floor(h||0), M=Math.round(((h||0)-H)*60); return `${H}h ${M}m`; };
