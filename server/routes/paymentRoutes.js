const r = require('express').Router();
const c = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

r.get('/',            protect, c.getAllPayments);
r.get('/summary',     protect, c.getPaymentSummary);
r.get('/:id',         protect, c.getPaymentById);
r.post('/',           protect, c.createPayment);
r.put('/:id',         protect, c.updatePayment);
r.delete('/:id',      protect, c.deletePayment);

module.exports = r;
