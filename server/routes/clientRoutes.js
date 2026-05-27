const r = require('express').Router();
const c = require('../controllers/clientController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',    protect, c.getAllClients);
r.get('/:id', protect, c.getClientById);
r.post('/',   protect, c.createClient);
r.put('/:id', protect, c.updateClient);
r.delete('/:id', protect, c.deleteClient);
module.exports = r;