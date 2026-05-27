const r = require('express').Router();
const c = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
r.get('/',    protect, c.getAllExpenses);
r.post('/',   protect, upload.single('receipt'), c.createExpense);
r.put('/:id', protect, c.updateExpense);
r.delete('/:id', protect, c.deleteExpense);
module.exports = r;