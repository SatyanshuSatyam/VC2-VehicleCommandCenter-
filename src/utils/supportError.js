export const LAST_ERROR_KEY = 'vc2_last_error';

export const readLastError = () => {
  try {
    const raw = sessionStorage.getItem(LAST_ERROR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.message !== 'string' || !parsed.message.trim()) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const clearLastError = () => {
  try {
    sessionStorage.removeItem(LAST_ERROR_KEY);
  } catch {
    // sessionStorage may be unavailable in restricted browser modes
  }
};

export const formatLastError = (err) => {
  if (!err) return '';
  const parts = [];
  const request = [err.method, err.path].filter(Boolean).join(' ');
  if (request) parts.push(request);
  if (err.status) parts.push(`HTTP ${err.status}`);
  const prefix = parts.length ? `${parts.join(' · ')}: ` : '';
  return `${prefix}${String(err.message).trim()}`;
};
