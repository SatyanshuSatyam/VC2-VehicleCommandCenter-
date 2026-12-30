import api from './api';

export const damageService = {
  getAll: (tripId) => api.get('/damage', { params: tripId ? { tripId } : {} }),
  upload: ({ tripId, phase, description, photo }) => {
    const form = new FormData();
    form.append('tripId', tripId);
    form.append('phase', phase);
    if (description) form.append('description', description);
    if (photo) form.append('photo', photo);
    return api.post('/damage', form);
  },
  delete: (id) => api.delete('/damage/' + id),
};
