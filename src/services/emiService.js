import api from './api';

export const emiService = {
  getAll: (params) => api.get('/emi', { params }),
  getByVehicle: (vehicleId) => api.get('/emi/vehicle/' + vehicleId),
  getById: (id) => api.get('/emi/' + id),
  create: (d) => api.post('/emi', d),
  update: (id, d) => api.put('/emi/' + id, d),
  markPaid: (id, payload) => api.put('/emi/' + id + '/pay', payload),
  delete: (id) => api.delete('/emi/' + id),
};
