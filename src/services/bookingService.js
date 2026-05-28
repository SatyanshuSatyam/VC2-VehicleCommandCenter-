import api from './api';

const normalize = (d) => {
	const payload = { ...d };
	if (payload.startDate) payload.startDate = new Date(payload.startDate).toISOString();
	if (payload.endDate) payload.endDate = new Date(payload.endDate).toISOString();
	if (payload.fare) payload.fare = parseFloat(payload.fare) || 0;
	if (payload.advanceAmount) payload.advanceAmount = parseFloat(payload.advanceAmount) || 0;
	return payload;
};

export const bookingService = {
	getAll: (p) => api.get('/bookings', { params: p }),
	getById: (id) => api.get('/bookings/' + id),
	create: (d) => api.post('/bookings', normalize(d)),
	update: (id, d) => api.put('/bookings/' + id, normalize(d)),
	delete: (id) => api.delete('/bookings/' + id),
};