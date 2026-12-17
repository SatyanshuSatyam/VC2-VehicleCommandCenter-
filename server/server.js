require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const path    = require('path');
const fs      = require('fs');
const { connectDB } = require('./config/database');

const app = express();

const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan('dev'));
app.use('/uploads', express.static(uploadsDir));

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

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(require('./middleware/errorMiddleware'));

const PORT = process.env.PORT || 5000;

// Only start listening after the database is reachable, so a failed
// connection can't leave a half-working API behind.
connectDB().then(() => {
  app.listen(PORT, () => console.log('🚗  VC2 API running →  http://localhost:' + PORT));
});
