const r = require('express').Router();
const c = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',    protect, c.getAllBookings);
r.get('/:id', protect, c.getBookingById);
r.post('/',   protect, c.createBooking);
r.put('/:id', protect, c.updateBooking);
r.delete('/:id', protect, c.deleteBooking);
module.exports = r;