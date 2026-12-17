import api from './api';

export const serviceReminderService = {
  getAll: (p) => api.get('/service-reminders', { params: p }),
  getAlerts: () => api.get('/service-reminders/alerts'),
  getById: (id) => api.get('/service-reminders/' + id),
  create: (d) => api.post('/service-reminders', d),
  update: (id, d) => api.put('/service-reminders/' + id, d),
  delete: (id) => api.delete('/service-reminders/' + id),
};
