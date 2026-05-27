const r = require('express').Router();
const c = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',             protect, c.getAllTrips);
r.get('/:id',          protect, c.getTripById);
r.post('/',            protect, c.createTrip);
r.put('/:id/complete', protect, c.completeTrip);
module.exports = r;