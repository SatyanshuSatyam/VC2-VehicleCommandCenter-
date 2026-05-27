const r = require('express').Router();
const c = require('../controllers/driverController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',    protect, c.getAllDrivers);
r.get('/:id', protect, c.getDriverById);
r.post('/',   protect, c.createDriver);
r.put('/:id', protect, c.updateDriver);
r.delete('/:id', protect, c.deleteDriver);
module.exports = r;