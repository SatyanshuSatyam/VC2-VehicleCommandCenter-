import api from './api';
export const vehicleService = {
  getAll: () => api.get('/vehicles'), getById: (id) => api.get('/vehicles/'+id),
  create: (d) => api.post('/vehicles', d), update: (id,d) => api.put('/vehicles/'+id, d),
  delete: (id) => api.delete('/vehicles/'+id), getProfitability: () => api.get('/vehicles/profitability'),
  getDocumentAlerts: (days) => api.get('/vehicles/document-alerts', { params: days ? { days } : {} }),
};