import api from './api';

export const emiService = {
  // Try to fetch all EMIs; if backend lacks a list route, return empty array
  getAll: async (params) => {
    try {
      return await api.get('/emi', { params });
    } catch (e) {
      // fallback: if backend doesn't support listing, return {data: {data:[]}}
      return { data: { success: true, data: [] } };
    }
  },
  getByVehicle: (vehicleId) => api.get('/emi/vehicle/' + vehicleId),
  getById: (id) => api.get('/emi/' + id),
  // Creation of EMI records may not be supported on older backends — try POST
  create: (d) => api.post('/emi', d),
  update: (id, d) => api.put('/emi/' + id, d),
  delete: (id) => api.delete('/emi/' + id),
  markPaid: (id, payload) => api.put('/emi/' + id + '/pay', payload),
};
