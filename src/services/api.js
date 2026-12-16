import axios from 'axios';
import { LAST_ERROR_KEY, clearLastError } from '../utils/supportError';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

const captureLastError = (err) => {
  const url = String(err.config?.url || '');
  // Support requests must not feed back into the error context.
  if (url.includes('/support/')) return;
  const status = err.response?.status || null;
  const method = String(err.config?.method || 'get').toUpperCase();
  const path = url.split('?')[0].slice(0, 120);
  const rawMessage = err.response?.data?.message || err.message || 'Request failed';
  const message = String(rawMessage).replace(/\s+/g, ' ').trim().slice(0, 240);
  try {
    sessionStorage.setItem(LAST_ERROR_KEY, JSON.stringify({
      status,
      method,
      path,
      message,
      at: Date.now(),
    }));
  } catch {
    // sessionStorage may be unavailable in restricted browser modes
  }
};

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('vc2_token');
  if (t) cfg.headers.Authorization = 'Bearer ' + t;
  return cfg;
});

api.interceptors.response.use(
  (r) => {
    const method = String(r.config?.method || 'get').toUpperCase();
    const url = String(r.config?.url || '');
    // A successful change means the previous transient error is likely resolved.
    if (method !== 'GET' && !url.includes('/support/')) clearLastError();
    return r;
  },
  (err) => {
    captureLastError(err);
    const status = err.response?.status;
    const url = err.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
    // Only force a re-login for expired sessions, never for a failed login attempt.
    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem('vc2_token');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
