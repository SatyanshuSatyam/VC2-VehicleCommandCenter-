import api from './api';

const filenameFromDisposition = (header, fallback) => {
  const match = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(header || '');
  if (!match) return fallback;
  try {
    return decodeURIComponent(match[1].replace(/"/g, '').trim());
  } catch {
    return fallback;
  }
};

const downloadWorkbook = async (url, params, fallbackName) => {
  const res = await api.get(url, { params, responseType: 'blob' });
  const blobUrl = URL.createObjectURL(res.data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filenameFromDisposition(
    res.headers?.['content-disposition'] || res.headers?.get?.('content-disposition'),
    fallbackName
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
};

export const exportService = {
  downloadTrips: (params = {}) =>
    downloadWorkbook('/exports/trips.xlsx', params, 'vc2-trips.xlsx'),
  downloadExpenses: (params = {}) =>
    downloadWorkbook('/exports/expenses.xlsx', params, 'vc2-expenses.xlsx'),
};
