import api from './api';

const hasFile = (data) => Object.values(data).some((value) => value instanceof File);

const toFormData = (data) => {
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined) return;
    if (key === 'receipt' && !(value instanceof File)) return;
    // Send null as an empty string so the backend can clear optional fields.
    form.append(key, value === null ? '' : value);
  });
  return form;
};

export const expenseService = {
  getAll: (p) => api.get('/expenses', { params: p }),
  getById: (id) => api.get('/expenses/' + id),
  create: (d) => api.post('/expenses', hasFile(d) ? toFormData(d) : d),
  update: (id, d) => api.put('/expenses/' + id, hasFile(d) ? toFormData(d) : d),
  delete: (id) => api.delete('/expenses/' + id),
};
