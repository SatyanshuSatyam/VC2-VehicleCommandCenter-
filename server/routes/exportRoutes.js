const r = require('express').Router();
const c = require('../controllers/exportController');
const { protect } = require('../middleware/authMiddleware');

r.get('/trips.xlsx',    protect, c.exportTrips);
r.get('/expenses.xlsx', protect, c.exportExpenses);

module.exports = r;
