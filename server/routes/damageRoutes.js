const r = require('express').Router();
const c = require('../controllers/damageLogController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

r.get('/',        protect, c.getAllDamageLogs);
r.post('/',       protect, upload.single('photo'), c.createDamageLog);
r.delete('/:id',  protect, c.deleteDamageLog);

module.exports = r;
