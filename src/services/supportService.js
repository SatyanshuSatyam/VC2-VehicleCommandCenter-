import api from './api';

export const supportService = {
  ask: (payload) => api.post('/support/assistant', payload),
  createTicket: (payload) => api.post('/support/tickets', payload),
  getMyTickets: () => api.get('/support/tickets/mine'),
  getAllTickets: () => api.get('/support/tickets'),
  updateTicket: (id, payload) => api.patch(`/support/tickets/${id}`, payload),
};
