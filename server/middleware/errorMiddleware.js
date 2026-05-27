module.exports = (err, req, res, next) => {
  console.error('VC2 Error:', err.message);
  let status  = err.statusCode || 500;
  let message = err.message    || 'Internal Server Error';
  if (err.name === 'SequelizeUniqueConstraintError') { status = 400; message = `Duplicate: ${err.errors[0]?.path} already exists`; }
  if (err.name === 'SequelizeValidationError')       { status = 400; message = err.errors.map(e => e.message).join(', '); }
  if (err.name === 'JsonWebTokenError')              { status = 401; message = 'Invalid token'; }
  res.status(status).json({ success: false, message });
};
