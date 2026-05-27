require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const path    = require('path');
const { connectDB } = require('./config/database');

const app = express();
connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/vehicles',  require('./routes/vehicleRoutes'));
app.use('/api/drivers',   require('./routes/driverRoutes'));
app.use('/api/clients',   require('./routes/clientRoutes'));
app.use('/api/bookings',  require('./routes/bookingRoutes'));
app.use('/api/trips',     require('./routes/tripRoutes'));
app.use('/api/expenses',  require('./routes/expenseRoutes'));
app.use('/api/emi',       require('./routes/emiRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'VC2 Vehicle Command Center', ts: new Date() })
);

app.use(require('./middleware/errorMiddleware'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('🚗  VC2 API running →  http://localhost:' + PORT));
