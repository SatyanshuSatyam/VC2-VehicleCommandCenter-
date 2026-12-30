const multer = require('multer');
const path   = require('path');
const { uploadsDir, isRemoteStorageEnabled } = require('../utils/fileStorage');

const storage = isRemoteStorageEnabled()
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadsDir),
      filename:    (req, file, cb) => {
        const safe = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, Date.now() + '-' + safe);
      },
    });

const fileFilter = (req, file, cb) => {
  if (/jpeg|jpg|png|webp|pdf/.test(path.extname(file.originalname).toLowerCase())) {
    return cb(null, true);
  }
  const err = new Error('Only JPG, PNG, WEBP and PDF files are allowed');
  err.statusCode = 400;
  cb(err);
};

module.exports = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
