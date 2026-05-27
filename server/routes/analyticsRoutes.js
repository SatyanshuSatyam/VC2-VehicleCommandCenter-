const r = require('express').Router();
const c = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
r.get('/dashboard',  protect, c.getDashboardSummary);
r.get('/monthly',    protect, c.getMonthlyReport);
r.get('/break-even', protect, c.getBreakEvenAnalysis);
r.get('/daily-log',  protect, c.getVehicleDailyLog);
module.exports = r;