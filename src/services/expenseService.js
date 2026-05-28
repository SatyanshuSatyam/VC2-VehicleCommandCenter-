import api from './api';
export const expenseService = {
  getAll: (p) => api.get('/expenses', { params: p }),
  getById: (id) => api.get('/expenses/' + id),
  create: (d) => {
    const f = new FormData();
    Object.keys(d).forEach(k => { if (d[k] !== undefined && d[k] !== null) f.append(k, d[k]); });
    // let browser set Content-Type including boundary
    return api.post('/expenses', f);
  },
  update: (id, d) => {
    if (d instanceof FormData) return api.put('/expenses/' + id, d);
    return api.put('/expenses/' + id, d);
  },
  delete: (id) => api.delete('/expenses/' + id),
};
