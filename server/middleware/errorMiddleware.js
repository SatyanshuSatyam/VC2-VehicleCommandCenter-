module.exports = (err, req, res, next) => {
  console.error('VC2 Error:', err.message);

  let status = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'SequelizeUniqueConstraintError') {
    status = 400;
    message = `Duplicate: ${err.errors[0]?.path || 'value'} already exists`;
  } else if (err.name === 'SequelizeValidationError') {
    status = 400;
    message = err.errors.map((e) => e.message).join(', ');
  } else if (err.name === 'SequelizeForeignKeyConstraintError') {
    status = 400;
    message = 'This record is still referenced by other data and cannot be changed or deleted';
  } else if (err.name === 'SequelizeDatabaseError') {
    status = 400;
    message = process.env.NODE_ENV === 'production' ? 'Invalid data supplied' : err.message;
  } else if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expired — please sign in again';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'File is too large (max 5MB)';
  }

  if (status >= 500 && process.env.NODE_ENV === 'production') message = 'Internal Server Error';

  res.status(status).json({ success: false, message });
};
