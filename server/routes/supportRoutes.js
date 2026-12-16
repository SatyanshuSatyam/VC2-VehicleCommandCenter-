const r = require('express').Router();
const c = require('../controllers/supportController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

r.post('/assistant', protect, c.askAssistant);

r.post('/tickets', protect, c.createTicket);
r.get('/tickets/mine', protect, c.getMyTickets);
r.get('/tickets', protect, adminOnly, c.getAllTickets);
r.patch('/tickets/:id', protect, adminOnly, c.updateTicket);

module.exports = r;
