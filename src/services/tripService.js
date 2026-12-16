import api from './api';
export const tripService = {
  getAll: (p) => api.get('/trips', { params: p }),
  getById: (id) => api.get('/trips/' + id),
  create: (d) => api.post('/trips', d),
  update: (id, d) => api.put('/trips/' + id, d),
  complete: (id, d) => api.put('/trips/' + id + '/complete', d),
  delete: (id) => api.delete('/trips/' + id),
};
