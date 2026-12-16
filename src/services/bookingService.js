import api from './api';

export const bookingService = {
  getAll: (p) => api.get('/bookings', { params: p }),
  getById: (id) => api.get('/bookings/' + id),
  create: (d) => api.post('/bookings', d),
  update: (id, d) => api.put('/bookings/' + id, d),
  delete: (id) => api.delete('/bookings/' + id),
};
