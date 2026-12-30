import api from './api';

export const paymentService = {
  getAll: (p) => api.get('/payments', { params: p }),
  getSummary: () => api.get('/payments/summary'),
  getById: (id) => api.get('/payments/' + id),
  create: (d) => api.post('/payments', d),
  update: (id, d) => api.put('/payments/' + id, d),
  delete: (id) => api.delete('/payments/' + id),
};
