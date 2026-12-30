require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const fs      = require('fs');
const { connectDB, sequelize } = require('./config/database');
const {
  uploadsDir,
  isRemoteStorageEnabled,
  getStoredFileStream,
} = require('./utils/fileStorage');

const app = express();

fs.mkdirSync(uploadsDir, { recursive: true });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = String(process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow same-origin / non-browser requests with no Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
}));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

if (isRemoteStorageEnabled()) {
  // Stream uploaded receipts/photos from S3-compatible storage.
  app.get('/uploads/:filename', async (req, res, next) => {
    try {
      const file = await getStoredFileStream(req.params.filename);
      if (!file) return res.status(404).json({ success: false, message: 'File not found' });
      res.setHeader('Content-Type', file.contentType);
      if (file.contentLength) res.setHeader('Content-Length', String(file.contentLength));
      file.stream.on('error', (err) => next(err));
      file.stream.pipe(res);
    } catch (err) {
      next(err);
    }
  });
} else {
  app.use('/uploads', express.static(uploadsDir));
}

app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/vehicles',  require('./routes/vehicleRoutes'));
app.use('/api/drivers',   require('./routes/driverRoutes'));
app.use('/api/clients',   require('./routes/clientRoutes'));
app.use('/api/bookings',  require('./routes/bookingRoutes'));
app.use('/api/trips',     require('./routes/tripRoutes'));
app.use('/api/expenses',  require('./routes/expenseRoutes'));
app.use('/api/emi',       require('./routes/emiRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/support',   require('./routes/supportRoutes'));
app.use('/api/damage',    require('./routes/damageRoutes'));
app.use('/api/payments',  require('./routes/paymentRoutes'));
app.use('/api/service-reminders', require('./routes/serviceReminderRoutes'));
app.use('/api/exports',   require('./routes/exportRoutes'));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'VC2 Vehicle Command Center', ts: new Date() })
);

app.get('/api/health/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', db: 'up', ts: new Date() });
  } catch {
    res.status(503).json({ status: 'error', db: 'down', ts: new Date() });
  }
});

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(require('./middleware/errorMiddleware'));

const PORT = process.env.PORT || 5000;

// Only start listening after the database is reachable, so a failed
// connection can't leave a half-working API behind.
connectDB().then(() => {
  const server = app.listen(PORT, () =>
    console.log('VC2 API running -> http://localhost:' + PORT)
  );

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`VC2 API received ${signal}, shutting down gracefully...`);
    const forceExit = setTimeout(() => process.exit(1), 10000);
    if (typeof forceExit.unref === 'function') forceExit.unref();

    server.close(async () => {
      try {
        await sequelize.close();
      } catch {
        // ignore close errors during shutdown
      }
      clearTimeout(forceExit);
      process.exit(0);
    });
    if (typeof server.closeIdleConnections === 'function') {
      server.closeIdleConnections();
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}).catch((err) => {
  console.error('VC2 API failed to start:', err?.message || err);
  process.exit(1);
});
