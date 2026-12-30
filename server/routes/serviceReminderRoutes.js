const r = require('express').Router();
const c = require('../controllers/serviceReminderController');
const { protect } = require('../middleware/authMiddleware');

r.get('/',          protect, c.getAllReminders);
r.get('/alerts',    protect, c.getReminderAlerts);
r.get('/:id',       protect, c.getReminderById);
r.post('/',         protect, c.createReminder);
r.put('/:id',       protect, c.updateReminder);
r.delete('/:id',    protect, c.deleteReminder);

module.exports = r;
