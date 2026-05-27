const r = require('express').Router();
const c = require('../controllers/emiController');
const { protect } = require('../middleware/authMiddleware');
r.get('/vehicle/:vehicleId', protect, c.getByVehicle);
r.put('/:id/pay',            protect, c.markPaid);
module.exports = r;