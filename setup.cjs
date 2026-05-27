/**
 * VC2 (VehicleCommandCenter) - Project Setup Script
 * ===================================================
 * Run from your Vite project root:  node setup.js
 *
 * Works on Windows, macOS, and Linux.
 * Uses only Node.js built-in modules — no pre-install needed.
 */

const fs   = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const os   = require('os');

const IS_WIN = os.platform() === 'win32';
const NPM    = IS_WIN ? 'npm.cmd' : 'npm';
const ROOT   = process.cwd();

// ─── ANSI colours (safe on Windows 10+) ─────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  green:  '\x1b[32m',
  blue:   '\x1b[34m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  red:    '\x1b[31m',
  bold:   '\x1b[1m',
};

const log  = (msg) => console.log(`${C.green}✓${C.reset} ${msg}`);
const info = (msg) => console.log(`${C.blue}→${C.reset} ${msg}`);
const warn = (msg) => console.log(`${C.yellow}!${C.reset} ${msg}`);
const head = (msg) => console.log(`\n${C.bold}${C.cyan}${msg}${C.reset}`);

// ─── Helpers ─────────────────────────────────────────────────────────────────
function mkdirs(...dirs) {
  dirs.forEach(d => {
    const full = path.join(ROOT, d);
    if (!fs.existsSync(full)) {
      fs.mkdirSync(full, { recursive: true });
      log(`Created  ${d}`);
    }
  });
}

function write(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content.trimStart(), 'utf8');
  log(`Written  ${relPath}`);
}

function run(cmd, cwd = ROOT) {
  info(`Running: ${cmd}`);
  try {
    execSync(cmd, { cwd, stdio: 'inherit', shell: true });
  } catch (e) {
    warn(`Command failed (continuing): ${cmd}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 1 — DIRECTORY STRUCTURE
// ═══════════════════════════════════════════════════════════════════════════════
head('[1/7] Creating directory structure');

mkdirs(
  // frontend
  'src/components/layout',
  'src/components/common',
  'src/components/forms',
  'src/components/charts',
  'src/pages',
  'src/context',
  'src/services',
  'src/utils',
  'src/hooks',
  // backend
  'server/config',
  'server/models',
  'server/migrations',
  'server/seeders',
  'server/controllers',
  'server/routes',
  'server/middleware',
  'server/utils',
  'server/uploads',
);

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 2 — CONFIG FILES
// ═══════════════════════════════════════════════════════════════════════════════
head('[2/7] Writing config files');

// vite.config.js — update with proxy
write('vite.config.js', `
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
`);

// Frontend .env
write('.env', `
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=VC2 Vehicle Command Center
`);

// index.html — update title & font
if (fs.existsSync(path.join(ROOT, 'index.html'))) {
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  html = html.replace(/<title>.*?<\/title>/s, '<title>VC2 – Vehicle Command Center</title>');
  if (!html.includes('fonts.googleapis.com')) {
    html = html.replace('</head>', `  <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  </head>`);
  }
  fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
  log('Updated  index.html (title + fonts)');
}

// Server .env
write('server/.env', `
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=vc2_fleet
DB_USER=vc2_user
DB_PASSWORD=vc2_secure_password

JWT_SECRET=vc2_super_secret_jwt_key_change_before_production
JWT_EXPIRE=7d
`);

// .sequelizerc
write('server/.sequelizerc', `
const path = require('path');
module.exports = {
  'config':           path.resolve('config', 'database.js'),
  'models-path':      path.resolve('models'),
  'seeders-path':     path.resolve('seeders'),
  'migrations-path':  path.resolve('migrations'),
};
`);

// server/package.json
write('server/package.json', `
{
  "name": "vc2-server",
  "version": "1.0.0",
  "description": "VC2 Vehicle Command Center - API Server",
  "main": "server.js",
  "scripts": {
    "start":   "node server.js",
    "dev":     "nodemon server.js",
    "seed":    "node seeders/runSeed.js"
  },
  "dependencies": {
    "bcryptjs":   "^2.4.3",
    "cors":       "^2.8.5",
    "dotenv":     "^16.4.5",
    "express":    "^4.18.2",
    "helmet":     "^7.1.0",
    "jsonwebtoken":"^9.0.2",
    "morgan":     "^1.10.0",
    "multer":     "^1.4.5-lts.1",
    "pg":         "^8.11.3",
    "pg-hstore":  "^2.3.4",
    "sequelize":  "^6.35.2"
  },
  "devDependencies": {
    "nodemon":        "^3.0.2",
    "sequelize-cli":  "^6.6.2"
  }
}
`);

log('Config files written');

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 3 — BACKEND FILES
// ═══════════════════════════════════════════════════════════════════════════════
head('[3/7] Writing backend source files');

// ── config/database.js ────────────────────────────────────────────────────────
write('server/config/database.js', `
require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect:  'postgres',
  host:      process.env.DB_HOST     || 'localhost',
  port:      parseInt(process.env.DB_PORT) || 5432,
  database:  process.env.DB_NAME     || 'vc2_fleet',
  username:  process.env.DB_USER     || 'vc2_user',
  password:  process.env.DB_PASSWORD || '',
  logging:   process.env.NODE_ENV === 'development' ? console.log : false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅  VC2 PostgreSQL connected');
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅  Database schema synced');
    }
  } catch (err) {
    console.error('❌  PostgreSQL connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
`);

// ── models/User.js ────────────────────────────────────────────────────────────
write('server/models/User.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

const User = sequelize.define('User', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username: {
    type: DataTypes.STRING, allowNull: false, unique: true,
    set(v) { this.setDataValue('username', v.toLowerCase()); },
  },
  email: {
    type: DataTypes.STRING, allowNull: false, unique: true,
    validate: { isEmail: true },
    set(v) { this.setDataValue('email', v.toLowerCase()); },
  },
  password: { type: DataTypes.STRING, allowNull: false, validate: { len: [6, 100] } },
  role:     { type: DataTypes.ENUM('admin', 'operator'), defaultValue: 'operator' },
}, {
  tableName: 'users',
  timestamps: true,
  defaultScope: { attributes: { exclude: ['password'] } },
  scopes:       { withPassword: { attributes: {} } },
});

User.beforeCreate(async (u) => { if (u.password) u.password = await bcrypt.hash(u.password, 10); });
User.beforeUpdate(async (u) => { if (u.changed('password')) u.password = await bcrypt.hash(u.password, 10); });

User.prototype.comparePassword = function (plain) { return bcrypt.compare(plain, this.password); };
User.prototype.generateJWT = function () {
  return jwt.sign({ id: this.id, role: this.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

module.exports = User;
`);

// ── models/Vehicle.js ─────────────────────────────────────────────────────────
write('server/models/Vehicle.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

const Vehicle = sequelize.define('Vehicle', {
  id:                     { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  registrationNumber:     { type: DataTypes.STRING(20), allowNull: false, unique: true,
                            set(v) { this.setDataValue('registrationNumber', v.toUpperCase()); } },
  model:                  { type: DataTypes.STRING, allowNull: false },
  year:                   { type: DataTypes.INTEGER, allowNull: false },
  color:                  { type: DataTypes.STRING(30) },
  seatingCapacity:        { type: DataTypes.INTEGER, defaultValue: 7, validate: { min: 1, max: 50 } },
  fuelType:               { type: DataTypes.ENUM('petrol','diesel','hybrid','electric'), defaultValue: 'diesel' },
  purchaseDate:           { type: DataTypes.DATEONLY, allowNull: false },
  purchasePrice:          { type: DataTypes.DECIMAL(12,2), allowNull: false },
  currentOdometer:        { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  status:                 { type: DataTypes.ENUM('available','rented','maintenance'), defaultValue: 'available' },
  // EMI fields
  hasEmi:                 { type: DataTypes.BOOLEAN, defaultValue: false },
  emiLoanAmount:          { type: DataTypes.DECIMAL(12,2) },
  emiInterestRate:        { type: DataTypes.DECIMAL(5,2) },
  emiTenureMonths:        { type: DataTypes.INTEGER },
  emiMonthlyInstallment:  { type: DataTypes.DECIMAL(10,2) },
  emiStartDate:           { type: DataTypes.DATEONLY },
  emiPaidInstallments:    { type: DataTypes.INTEGER, defaultValue: 0 },
  notes:                  { type: DataTypes.TEXT },
}, {
  tableName: 'vehicles',
  timestamps: true,
  indexes: [{ fields: ['status'] }, { fields: ['registrationNumber'] }],
});

Vehicle.addHook('beforeValidate', (v) => {
  if (v.hasEmi && (!v.emiLoanAmount || !v.emiInterestRate || !v.emiTenureMonths || !v.emiStartDate)) {
    throw new Error('All EMI fields are required when hasEmi is true');
  }
});

module.exports = Vehicle;
`);

// ── models/Driver.js ──────────────────────────────────────────────────────────
write('server/models/Driver.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

const Driver = sequelize.define('Driver', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:           { type: DataTypes.STRING, allowNull: false },
  phone:          { type: DataTypes.STRING(15), allowNull: false },
  licenseNumber:  { type: DataTypes.STRING(20), allowNull: false, unique: true,
                    set(v) { this.setDataValue('licenseNumber', v.toUpperCase()); } },
  licenseExpiry:  { type: DataTypes.DATEONLY },
  address:        { type: DataTypes.TEXT },
  standardRate:   { type: DataTypes.DECIMAL(10,2), allowNull: false, comment: 'INR per hour' },
  overtimeRate:   { type: DataTypes.DECIMAL(10,2), allowNull: false, comment: 'INR per hour OT' },
  standardHours:  { type: DataTypes.INTEGER, defaultValue: 12, comment: 'Hours before OT' },
  status:         { type: DataTypes.ENUM('available','on-trip','off-duty'), defaultValue: 'available' },
}, { tableName: 'drivers', timestamps: true });

Driver.addHook('beforeValidate', (d) => {
  if (parseFloat(d.overtimeRate) < parseFloat(d.standardRate))
    throw new Error('Overtime rate must be >= standard rate');
});

module.exports = Driver;
`);

// ── models/Client.js ──────────────────────────────────────────────────────────
write('server/models/Client.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

const Client = sequelize.define('Client', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:        { type: DataTypes.STRING, allowNull: false },
  phone:       { type: DataTypes.STRING(15), allowNull: false },
  email:       { type: DataTypes.STRING, unique: true, validate: { isEmail: true },
                 set(v) { if (v) this.setDataValue('email', v.toLowerCase()); } },
  address:     { type: DataTypes.TEXT },
  gstNumber:   { type: DataTypes.STRING(15),
                 set(v) { if (v) this.setDataValue('gstNumber', v.toUpperCase()); } },
  vendorType:  { type: DataTypes.STRING(100), comment: 'e.g. Railway, Corporate, Individual' },
}, { tableName: 'clients', timestamps: true });

module.exports = Client;
`);

// ── models/Booking.js ─────────────────────────────────────────────────────────
write('server/models/Booking.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

const Booking = sequelize.define('Booking', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  bookingNumber:  { type: DataTypes.STRING(20), unique: true, allowNull: false },
  vehicleId:      { type: DataTypes.INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' } },
  clientId:       { type: DataTypes.INTEGER, allowNull: false, references: { model: 'clients',  key: 'id' } },
  rentalType:     { type: DataTypes.ENUM('monthly','daily','per-km'), allowNull: false },
  rate:           { type: DataTypes.DECIMAL(10,2), allowNull: false },
  startDate:      { type: DataTypes.DATEONLY, allowNull: false },
  endDate:        { type: DataTypes.DATEONLY },
  status:         { type: DataTypes.ENUM('active','completed','cancelled'), defaultValue: 'active' },
  advancePayment: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  notes:          { type: DataTypes.TEXT },
}, { tableName: 'bookings', timestamps: true });

Booking.beforeCreate((b) => { if (!b.bookingNumber) b.bookingNumber = 'BK' + Date.now(); });

module.exports = Booking;
`);

// ── models/Trip.js ────────────────────────────────────────────────────────────
write('server/models/Trip.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

// Direct digital equivalent of Excel logbook columns — per-car perspective
const Trip = sequelize.define('Trip', {
  id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tripNumber:    { type: DataTypes.STRING(20), unique: true, allowNull: false },
  bookingId:     { type: DataTypes.INTEGER, allowNull: false, references: { model: 'bookings', key: 'id' } },
  driverId:      { type: DataTypes.INTEGER, references: { model: 'drivers', key: 'id' } },
  // Journey (FROM → TO)
  journeyFrom:   { type: DataTypes.STRING(255) },
  journeyTo:     { type: DataTypes.STRING(255) },
  // Hours (OUT / RETURN / TOTAL)
  startDateTime: { type: DataTypes.DATE, allowNull: false },
  endDateTime:   { type: DataTypes.DATE },
  durationHours: { type: DataTypes.DECIMAL(10,2), comment: 'Auto-calculated' },
  overtimeHours: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  // Odometer (START / FINISH / DISTANCE)
  startOdometer: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  endOdometer:   { type: DataTypes.DECIMAL(10,2) },
  distanceKm:    { type: DataTypes.DECIMAL(10,2), comment: 'Auto-calculated' },
  // Financials
  earnings:      { type: DataTypes.DECIMAL(10,2) },
  driverCost:    { type: DataTypes.DECIMAL(10,2) },
  status:        { type: DataTypes.ENUM('ongoing','completed'), defaultValue: 'ongoing' },
  notes:         { type: DataTypes.TEXT },
}, {
  tableName: 'trips',
  timestamps: true,
  indexes: [{ fields: ['bookingId'] }, { fields: ['driverId'] }, { fields: ['status'] }],
});

Trip.beforeCreate((t) => { if (!t.tripNumber) t.tripNumber = 'TR' + Date.now(); });
Trip.addHook('beforeValidate', (t) => {
  if (t.endOdometer && parseFloat(t.endOdometer) <= parseFloat(t.startOdometer))
    throw new Error('End odometer must be greater than start odometer');
});

module.exports = Trip;
`);

// ── models/Expense.js ─────────────────────────────────────────────────────────
write('server/models/Expense.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

// Per-car expense rows — mirrors Excel: FUEL AMOUNT, LITRES, CAR EXPENSE cols
const Expense = sequelize.define('Expense', {
  id:               { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vehicleId:        { type: DataTypes.INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' } },
  category:         { type: DataTypes.ENUM('fuel','servicing','repair','insurance','driver-payment','tyre','emi','other'), allowNull: false },
  amount:           { type: DataTypes.DECIMAL(10,2), allowNull: false, validate: { min: 0 } },
  fuelLitres:       { type: DataTypes.DECIMAL(8,2), comment: 'Litres — fuel only' },
  fuelPricePerLitre:{ type: DataTypes.DECIMAL(8,2) },
  date:             { type: DataTypes.DATEONLY, allowNull: false },
  description:      { type: DataTypes.TEXT, allowNull: false },
  invoiceNumber:    { type: DataTypes.STRING(50) },
  receiptUrl:       { type: DataTypes.STRING },
  vendor:           { type: DataTypes.STRING },
}, {
  tableName: 'expenses',
  timestamps: true,
  indexes: [{ fields: ['vehicleId','date'] }, { fields: ['category'] }],
});

module.exports = Expense;
`);

// ── models/EMIPayment.js ──────────────────────────────────────────────────────
write('server/models/EMIPayment.js', `
const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

const EMIPayment = sequelize.define('EMIPayment', {
  id:                 { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vehicleId:          { type: DataTypes.INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' } },
  installmentNumber:  { type: DataTypes.INTEGER, allowNull: false },
  amount:             { type: DataTypes.DECIMAL(10,2), allowNull: false },
  dueDate:            { type: DataTypes.DATEONLY, allowNull: false },
  paidDate:           { type: DataTypes.DATEONLY },
  status:             { type: DataTypes.ENUM('pending','paid','overdue'), defaultValue: 'pending' },
  transactionId:      { type: DataTypes.STRING(100) },
}, {
  tableName: 'emi_payments',
  timestamps: true,
  indexes: [
    { fields: ['vehicleId','installmentNumber'], unique: true },
    { fields: ['dueDate'] },
  ],
});

EMIPayment.beforeUpdate((p) => {
  if (p.changed('paidDate') && p.paidDate) p.status = 'paid';
});

module.exports = EMIPayment;
`);

// ── models/index.js ───────────────────────────────────────────────────────────
write('server/models/index.js', `
const User       = require('./User');
const Vehicle    = require('./Vehicle');
const Driver     = require('./Driver');
const Client     = require('./Client');
const Booking    = require('./Booking');
const Trip       = require('./Trip');
const Expense    = require('./Expense');
const EMIPayment = require('./EMIPayment');
const { sequelize } = require('../config/database');

// ─── Associations ─────────────────────────────────
Vehicle.hasMany(Booking,    { foreignKey: 'vehicleId', as: 'bookings',    onDelete: 'RESTRICT' });
Vehicle.hasMany(Expense,    { foreignKey: 'vehicleId', as: 'expenses',    onDelete: 'CASCADE'  });
Vehicle.hasMany(EMIPayment, { foreignKey: 'vehicleId', as: 'emiPayments', onDelete: 'CASCADE'  });

Driver.hasMany(Trip, { foreignKey: 'driverId', as: 'trips' });

Client.hasMany(Booking, { foreignKey: 'clientId', as: 'bookings' });

Booking.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });
Booking.belongsTo(Client,  { foreignKey: 'clientId',  as: 'client'  });
Booking.hasMany(Trip,      { foreignKey: 'bookingId', as: 'trips'   });

Trip.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });
Trip.belongsTo(Driver,  { foreignKey: 'driverId',  as: 'driver'  });

Expense.belongsTo(Vehicle,    { foreignKey: 'vehicleId', as: 'vehicle' });
EMIPayment.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

module.exports = { User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment, sequelize };
`);

// ── utils/calculations.js ────────────────────────────────────────────────────
write('server/utils/calculations.js', `
const { getDaysBetween, getHoursBetween } = require('./dateHelpers');

const calculateTripEarnings = (booking, trip) => {
  switch (booking.rentalType) {
    case 'monthly': {
      const days = getDaysBetween(trip.startDateTime, trip.endDateTime);
      return +((days / 30) * +booking.rate).toFixed(2);
    }
    case 'daily': {
      const days = getDaysBetween(trip.startDateTime, trip.endDateTime) || 1;
      return +(days * +booking.rate).toFixed(2);
    }
    case 'per-km':
      return +(+trip.distanceKm * +booking.rate).toFixed(2);
    default: return 0;
  }
};

const calculateDriverCost = (trip, driver) => {
  const totalHours = getHoursBetween(trip.startDateTime, trip.endDateTime);
  const limit = driver.standardHours || 12;
  let overtimeHours = totalHours > limit ? totalHours - limit : 0;
  const endHour = new Date(trip.endDateTime).getHours();
  if (endHour >= 22 && overtimeHours === 0) overtimeHours = 1;
  const standardHours = totalHours - overtimeHours;
  const driverCost = +(standardHours * +driver.standardRate + overtimeHours * +driver.overtimeRate).toFixed(2);
  return { driverCost, overtimeHours: +overtimeHours.toFixed(2) };
};

// EMI = [P × R × (1+R)^N] / [(1+R)^N - 1]
const calculateEMI = (loanAmount, annualRate, months) => {
  const P = +loanAmount, N = +months;
  const R = +annualRate / 12 / 100;
  if (R === 0) return +(P / N).toFixed(2);
  return +(P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1)).toFixed(2);
};

const calculateVehicleProfitability = (income, expenses, emiPaid) => {
  const net = income - expenses - emiPaid;
  return { netProfit: +net.toFixed(2), profitMargin: income > 0 ? +((net / income) * 100).toFixed(2) : 0 };
};

module.exports = { calculateTripEarnings, calculateDriverCost, calculateEMI, calculateVehicleProfitability };
`);

// ── utils/dateHelpers.js ──────────────────────────────────────────────────────
write('server/utils/dateHelpers.js', `
const getDaysBetween   = (s, e) => Math.ceil((new Date(e) - new Date(s)) / 86400000);
const getHoursBetween  = (s, e) => (new Date(e) - new Date(s)) / 3600000;
const isAfterHour      = (date, h) => new Date(date).getHours() >= h;
const addMonths        = (date, n) => { const d = new Date(date); d.setMonth(d.getMonth() + n); return d; };
const toDateStr        = (date) => new Date(date).toISOString().split('T')[0];

module.exports = { getDaysBetween, getHoursBetween, isAfterHour, addMonths, toDateStr };
`);

// ── utils/validators.js ───────────────────────────────────────────────────────
write('server/utils/validators.js', `
const isValidRegNo  = (r) => /^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/.test(r);
const isValidPhone  = (p) => /^[6-9]\\d{9}$/.test((p||'').replace(/[^0-9]/g,''));
const isValidGST    = (g) => g && g.length === 15;
const isValidLic    = (l) => l && l.length >= 10;
module.exports = { isValidRegNo, isValidPhone, isValidGST, isValidLic };
`);

// ── middleware/authMiddleware.js ──────────────────────────────────────────────
write('server/middleware/authMiddleware.js', `
const jwt = require('jsonwebtoken');
const { User } = require('../models');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer'))
    token = req.headers.authorization.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Not authorised — no token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findByPk(decoded.id);
    next();
  } catch { res.status(401).json({ success: false, message: 'Invalid or expired token' }); }
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Admin access required' });
  next();
};
`);

// ── middleware/errorMiddleware.js ─────────────────────────────────────────────
write('server/middleware/errorMiddleware.js', `
module.exports = (err, req, res, next) => {
  console.error('VC2 Error:', err.message);
  let status  = err.statusCode || 500;
  let message = err.message    || 'Internal Server Error';
  if (err.name === 'SequelizeUniqueConstraintError') { status = 400; message = \`Duplicate: \${err.errors[0]?.path} already exists\`; }
  if (err.name === 'SequelizeValidationError')       { status = 400; message = err.errors.map(e => e.message).join(', '); }
  if (err.name === 'JsonWebTokenError')              { status = 401; message = 'Invalid token'; }
  res.status(status).json({ success: false, message });
};
`);

// ── middleware/uploadMiddleware.js ────────────────────────────────────────────
write('server/middleware/uploadMiddleware.js', `
const multer = require('multer');
const path   = require('path');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const fileFilter = (req, file, cb) => {
  /jpeg|jpg|png|pdf/.test(path.extname(file.originalname).toLowerCase())
    ? cb(null, true) : cb(new Error('Only images and PDFs allowed'));
};
module.exports = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
`);

// ── controllers ───────────────────────────────────────────────────────────────
write('server/controllers/authController.js', `
const { User } = require('../models');

exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    if (await User.findOne({ where: { email } }))
      return res.status(400).json({ success: false, message: 'Email already registered' });
    const user  = await User.create({ username, email, password });
    const token = user.generateJWT();
    res.status(201).json({ success: true, token, user });
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    res.json({ success: true, token: user.generateJWT(), user });
  } catch (e) { next(e); }
};

exports.getMe = (req, res) => res.json({ success: true, user: req.user });
`);

write('server/controllers/vehicleController.js', `
const { Vehicle, EMIPayment, Booking, sequelize } = require('../models');
const { calculateEMI, calculateVehicleProfitability } = require('../utils/calculations');
const { QueryTypes } = require('sequelize');

exports.getAllVehicles = async (req, res, next) => {
  try {
    const rows = await Vehicle.findAll({ order: [['model','ASC']] });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getVehicleById = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id, {
      include: [{ model: EMIPayment, as: 'emiPayments', order: [['installmentNumber','ASC']] }],
    });
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data: v });
  } catch (e) { next(e); }
};

exports.createVehicle = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const data = { ...req.body };
      if (data.hasEmi) data.emiMonthlyInstallment = calculateEMI(data.emiLoanAmount, data.emiInterestRate, data.emiTenureMonths);
      const vehicle = await Vehicle.create(data, { transaction: t });
      if (vehicle.hasEmi) {
        const rows = [];
        for (let i = 1; i <= vehicle.emiTenureMonths; i++) {
          const d = new Date(vehicle.emiStartDate);
          d.setMonth(d.getMonth() + i - 1);
          rows.push({ vehicleId: vehicle.id, installmentNumber: i, amount: vehicle.emiMonthlyInstallment, dueDate: d.toISOString().split('T')[0] });
        }
        await EMIPayment.bulkCreate(rows, { transaction: t });
      }
      return vehicle;
    });
    res.status(201).json({ success: true, data: result });
  } catch (e) { next(e); }
};

exports.updateVehicle = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id);
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    await v.update(req.body);
    res.json({ success: true, data: v });
  } catch (e) { next(e); }
};

exports.deleteVehicle = async (req, res, next) => {
  try {
    const v = await Vehicle.findByPk(req.params.id);
    if (!v) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    const active = await Booking.findOne({ where: { vehicleId: req.params.id, status: 'active' } });
    if (active) return res.status(400).json({ success: false, message: 'Cannot delete — active bookings exist' });
    await v.destroy();
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (e) { next(e); }
};

exports.getVehicleProfitability = async (req, res, next) => {
  try {
    const rows = await sequelize.query(\`
      SELECT v.id, v.model, v."registrationNumber", v.status,
        COALESCE(SUM(t.earnings),0)  AS "totalEarnings",
        COALESCE(SUM(e.amount),0)    AS "totalExpenses",
        COALESCE(SUM(CASE WHEN ep.status='paid' THEN ep.amount ELSE 0 END),0) AS "emiPaid"
      FROM vehicles v
      LEFT JOIN bookings b   ON b."vehicleId" = v.id
      LEFT JOIN trips t      ON t."bookingId" = b.id AND t.status='completed'
      LEFT JOIN expenses e   ON e."vehicleId" = v.id
      LEFT JOIN emi_payments ep ON ep."vehicleId" = v.id
      GROUP BY v.id ORDER BY v.model
    \`, { type: QueryTypes.SELECT });
    const data = rows.map(r => ({ ...r, ...calculateVehicleProfitability(+r.totalEarnings, +r.totalExpenses, +r.emiPaid) }));
    res.json({ success: true, data });
  } catch (e) { next(e); }
};
`);

write('server/controllers/tripController.js', `
const { Trip, Booking, Driver, Vehicle, Expense, sequelize } = require('../models');
const { calculateTripEarnings, calculateDriverCost } = require('../utils/calculations');

exports.getAllTrips = async (req, res, next) => {
  try {
    const { vehicleId, status } = req.query;
    const where = status ? { status } : {};
    const bWhere = vehicleId ? { vehicleId } : {};
    const rows = await Trip.findAll({
      where,
      include: [
        { model: Booking, as: 'booking', where: Object.keys(bWhere).length ? bWhere : undefined,
          include: [{ model: Vehicle, as: 'vehicle' }] },
        { model: Driver, as: 'driver' },
      ],
      order: [['startDateTime','DESC']],
    });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};

exports.getTripById = async (req, res, next) => {
  try {
    const t = await Trip.findByPk(req.params.id, {
      include: [{ model: Booking, as: 'booking', include: [{ model: Vehicle, as: 'vehicle' }] }, { model: Driver, as: 'driver' }],
    });
    if (!t) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: t });
  } catch (e) { next(e); }
};

exports.createTrip = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const { bookingId, driverId, startDateTime, startOdometer, journeyFrom, journeyTo, notes } = req.body;
      const booking = await Booking.findByPk(bookingId, { transaction: t });
      if (!booking || booking.status !== 'active') throw new Error('Invalid or inactive booking');
      const driver = driverId ? await Driver.findByPk(driverId, { transaction: t }) : null;
      if (driverId && (!driver || driver.status !== 'available')) throw new Error('Driver not available');
      const trip = await Trip.create({ bookingId, driverId, startDateTime, startOdometer, journeyFrom, journeyTo, notes, status: 'ongoing' }, { transaction: t });
      if (driver) await driver.update({ status: 'on-trip' }, { transaction: t });
      await Vehicle.update({ status: 'rented' }, { where: { id: booking.vehicleId }, transaction: t });
      return trip;
    });
    res.status(201).json({ success: true, data: result });
  } catch (e) { next(e); }
};

exports.completeTrip = async (req, res, next) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const trip = await Trip.findByPk(req.params.id, {
        include: [{ model: Booking, as: 'booking' }, { model: Driver, as: 'driver' }], transaction: t,
      });
      if (!trip || trip.status !== 'ongoing') throw new Error('Trip not found or already completed');
      const { endDateTime, endOdometer } = req.body;
      const distanceKm    = parseFloat(endOdometer) - parseFloat(trip.startOdometer);
      const durationHours = (new Date(endDateTime) - new Date(trip.startDateTime)) / 3600000;
      const earnings      = calculateTripEarnings(trip.booking, { ...trip.toJSON(), distanceKm, endDateTime });
      const { driverCost, overtimeHours } = trip.driver
        ? calculateDriverCost({ ...trip.toJSON(), endDateTime }, trip.driver)
        : { driverCost: 0, overtimeHours: 0 };
      await trip.update({ endDateTime, endOdometer, distanceKm, durationHours, earnings, driverCost, overtimeHours, status: 'completed' }, { transaction: t });
      await Vehicle.update({ currentOdometer: endOdometer, status: 'available' }, { where: { id: trip.booking.vehicleId }, transaction: t });
      if (trip.driver) await trip.driver.update({ status: 'available' }, { transaction: t });
      if (driverCost > 0) await Expense.create({ vehicleId: trip.booking.vehicleId, category: 'driver-payment', amount: driverCost, date: new Date(endDateTime).toISOString().split('T')[0], description: 'Driver payment — ' + trip.tripNumber }, { transaction: t });
      return trip;
    });
    res.json({ success: true, data: result });
  } catch (e) { next(e); }
};
`);

write('server/controllers/expenseController.js', `
const { Expense, Vehicle } = require('../models');

exports.getAllExpenses = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
    if (req.query.category)  where.category  = req.query.category;
    const rows = await Expense.findAll({ where, include: [{ model: Vehicle, as: 'vehicle' }], order: [['date','DESC']] });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (e) { next(e); }
};
exports.createExpense = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) data.receiptUrl = '/uploads/' + req.file.filename;
    const row = await Expense.create(data);
    res.status(201).json({ success: true, data: row });
  } catch (e) { next(e); }
};
exports.updateExpense = async (req, res, next) => {
  try {
    const row = await Expense.findByPk(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Expense not found' });
    await row.update(req.body);
    res.json({ success: true, data: row });
  } catch (e) { next(e); }
};
exports.deleteExpense = async (req, res, next) => {
  try {
    const row = await Expense.findByPk(req.params.id);
    if (!row) return res.status(404).json({ success: false, message: 'Expense not found' });
    await row.destroy();
    res.json({ success: true, message: 'Expense deleted' });
  } catch (e) { next(e); }
};
`);

write('server/controllers/driverController.js', `
const { Driver, Trip } = require('../models');
exports.getAllDrivers  = async (req, res, next) => { try { const d = await Driver.findAll({ order: [['name','ASC']] }); res.json({ success:true, data:d }); } catch(e){next(e);} };
exports.getDriverById = async (req, res, next) => { try { const d = await Driver.findByPk(req.params.id, { include:[{model:Trip,as:'trips',limit:10,order:[['startDateTime','DESC']]}] }); if(!d) return res.status(404).json({success:false,message:'Driver not found'}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.createDriver  = async (req, res, next) => { try { const d = await Driver.create(req.body); res.status(201).json({success:true,data:d}); } catch(e){next(e);} };
exports.updateDriver  = async (req, res, next) => { try { const d = await Driver.findByPk(req.params.id); if(!d) return res.status(404).json({success:false,message:'Driver not found'}); await d.update(req.body); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.deleteDriver  = async (req, res, next) => { try { const d = await Driver.findByPk(req.params.id); if(!d||d.status==='on-trip') return res.status(400).json({success:false,message:'Cannot delete'}); await d.destroy(); res.json({success:true,message:'Driver deleted'}); } catch(e){next(e);} };
`);

write('server/controllers/clientController.js', `
const { Client, Booking } = require('../models');
exports.getAllClients  = async (req, res, next) => { try { const d = await Client.findAll({order:[['name','ASC']]}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.getClientById = async (req, res, next) => { try { const d = await Client.findByPk(req.params.id,{include:[{model:Booking,as:'bookings'}]}); if(!d) return res.status(404).json({success:false,message:'Not found'}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.createClient  = async (req, res, next) => { try { const d = await Client.create(req.body); res.status(201).json({success:true,data:d}); } catch(e){next(e);} };
exports.updateClient  = async (req, res, next) => { try { const d = await Client.findByPk(req.params.id); if(!d) return res.status(404).json({success:false,message:'Not found'}); await d.update(req.body); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.deleteClient  = async (req, res, next) => { try { const d = await Client.findByPk(req.params.id); if(!d) return res.status(404).json({success:false,message:'Not found'}); await d.destroy(); res.json({success:true,message:'Deleted'}); } catch(e){next(e);} };
`);

write('server/controllers/bookingController.js', `
const { Booking, Vehicle, Client, Trip } = require('../models');
exports.getAllBookings  = async (req, res, next) => { try { const d = await Booking.findAll({include:[{model:Vehicle,as:'vehicle'},{model:Client,as:'client'}],order:[['startDate','DESC']]}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.getBookingById = async (req, res, next) => { try { const d = await Booking.findByPk(req.params.id,{include:[{model:Vehicle,as:'vehicle'},{model:Client,as:'client'},{model:Trip,as:'trips'}]}); if(!d) return res.status(404).json({success:false,message:'Not found'}); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.createBooking  = async (req, res, next) => { try { const d = await Booking.create(req.body); res.status(201).json({success:true,data:d}); } catch(e){next(e);} };
exports.updateBooking  = async (req, res, next) => { try { const d = await Booking.findByPk(req.params.id); if(!d) return res.status(404).json({success:false,message:'Not found'}); await d.update(req.body); res.json({success:true,data:d}); } catch(e){next(e);} };
`);

write('server/controllers/analyticsController.js', `
const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

exports.getDashboardSummary = async (req, res, next) => {
  try {
    const [s] = await sequelize.query(\`
      SELECT
        (SELECT COALESCE(SUM(earnings),0) FROM trips WHERE status='completed')            AS "totalIncome",
        (SELECT COALESCE(SUM(amount),0) FROM expenses)                                    AS "totalExpenses",
        (SELECT COALESCE(SUM(amount),0) FROM emi_payments WHERE status='pending')         AS "pendingEMI",
        (SELECT COUNT(*) FROM vehicles WHERE status='available')                          AS "availableVehicles",
        (SELECT COUNT(*) FROM vehicles WHERE status='rented')                             AS "rentedVehicles",
        (SELECT COUNT(*) FROM drivers  WHERE status='available')                          AS "availableDrivers",
        (SELECT COUNT(*) FROM trips    WHERE status='ongoing')                            AS "ongoingTrips"
    \`, { type: QueryTypes.SELECT });
    s.netProfit = parseFloat(s.totalIncome) - parseFloat(s.totalExpenses);
    res.json({ success: true, data: s });
  } catch (e) { next(e); }
};

exports.getMonthlyReport = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const rows = await sequelize.query(\`
      SELECT EXTRACT(MONTH FROM "startDateTime") AS month,
             COALESCE(SUM(earnings),0)           AS income,
             COALESCE(SUM("driverCost"),0)        AS driver_cost,
             COUNT(*)                             AS trip_count
      FROM trips
      WHERE EXTRACT(YEAR FROM "startDateTime") = :year AND status='completed'
      GROUP BY month ORDER BY month
    \`, { replacements: { year }, type: QueryTypes.SELECT });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};

exports.getBreakEvenAnalysis = async (req, res, next) => {
  try {
    const rows = await sequelize.query(\`
      SELECT v.id, v.model, v."registrationNumber", v."purchasePrice",
        COALESCE(SUM(t.earnings),0)  AS "totalEarnings",
        COALESCE(SUM(e.amount),0)    AS "totalExpenses",
        COALESCE(SUM(CASE WHEN ep.status='paid' THEN ep.amount ELSE 0 END),0) AS "emiPaid",
        v."purchasePrice" - COALESCE(SUM(t.earnings),0) + COALESCE(SUM(e.amount),0) AS "breakEvenRemaining"
      FROM vehicles v
      LEFT JOIN bookings b ON b."vehicleId"=v.id
      LEFT JOIN trips t    ON t."bookingId"=b.id AND t.status='completed'
      LEFT JOIN expenses e ON e."vehicleId"=v.id
      LEFT JOIN emi_payments ep ON ep."vehicleId"=v.id
      GROUP BY v.id ORDER BY "breakEvenRemaining" ASC
    \`, { type: QueryTypes.SELECT });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};

exports.getVehicleDailyLog = async (req, res, next) => {
  try {
    const { vehicleId, month, year } = req.query;
    const rows = await sequelize.query(\`
      SELECT t.id, t."tripNumber",
             t."startDateTime", t."endDateTime",
             t."durationHours", t."overtimeHours",
             t."journeyFrom", t."journeyTo",
             t."startOdometer", t."endOdometer", t."distanceKm",
             d.name AS "driverName",
             t.earnings, t."driverCost", t.status
      FROM trips t
      LEFT JOIN bookings b ON b.id = t."bookingId"
      LEFT JOIN drivers  d ON d.id = t."driverId"
      WHERE b."vehicleId" = :vehicleId
        AND EXTRACT(MONTH FROM t."startDateTime") = :month
        AND EXTRACT(YEAR  FROM t."startDateTime") = :year
      ORDER BY t."startDateTime"
    \`, {
      replacements: { vehicleId, month: month||new Date().getMonth()+1, year: year||new Date().getFullYear() },
      type: QueryTypes.SELECT,
    });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};
`);

write('server/controllers/emiController.js', `
const { EMIPayment } = require('../models');
exports.getByVehicle = async (req, res, next) => { try { const d = await EMIPayment.findAll({ where:{vehicleId:req.params.vehicleId}, order:[['installmentNumber','ASC']] }); res.json({success:true,data:d}); } catch(e){next(e);} };
exports.markPaid     = async (req, res, next) => { try { const p = await EMIPayment.findByPk(req.params.id); if(!p) return res.status(404).json({success:false,message:'Not found'}); await p.update({paidDate:req.body.paidDate||new Date(),transactionId:req.body.transactionId}); res.json({success:true,data:p}); } catch(e){next(e);} };
`);

// ── routes ────────────────────────────────────────────────────────────────────
const routes = {
  'authRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
r.post('/register', c.register);
r.post('/login',    c.login);
r.get('/me',        protect, c.getMe);
module.exports = r;`,

  'vehicleRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/vehicleController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',              protect, c.getAllVehicles);
r.get('/profitability', protect, c.getVehicleProfitability);
r.get('/:id',           protect, c.getVehicleById);
r.post('/',             protect, c.createVehicle);
r.put('/:id',           protect, c.updateVehicle);
r.delete('/:id',        protect, c.deleteVehicle);
module.exports = r;`,

  'driverRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/driverController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',    protect, c.getAllDrivers);
r.get('/:id', protect, c.getDriverById);
r.post('/',   protect, c.createDriver);
r.put('/:id', protect, c.updateDriver);
r.delete('/:id', protect, c.deleteDriver);
module.exports = r;`,

  'clientRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/clientController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',    protect, c.getAllClients);
r.get('/:id', protect, c.getClientById);
r.post('/',   protect, c.createClient);
r.put('/:id', protect, c.updateClient);
r.delete('/:id', protect, c.deleteClient);
module.exports = r;`,

  'bookingRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',    protect, c.getAllBookings);
r.get('/:id', protect, c.getBookingById);
r.post('/',   protect, c.createBooking);
r.put('/:id', protect, c.updateBooking);
module.exports = r;`,

  'tripRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');
r.get('/',             protect, c.getAllTrips);
r.get('/:id',          protect, c.getTripById);
r.post('/',            protect, c.createTrip);
r.put('/:id/complete', protect, c.completeTrip);
module.exports = r;`,

  'expenseRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
r.get('/',    protect, c.getAllExpenses);
r.post('/',   protect, upload.single('receipt'), c.createExpense);
r.put('/:id', protect, c.updateExpense);
r.delete('/:id', protect, c.deleteExpense);
module.exports = r;`,

  'emiRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/emiController');
const { protect } = require('../middleware/authMiddleware');
r.get('/vehicle/:vehicleId', protect, c.getByVehicle);
r.put('/:id/pay',            protect, c.markPaid);
module.exports = r;`,

  'analyticsRoutes.js': `
const r = require('express').Router();
const c = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
r.get('/dashboard',  protect, c.getDashboardSummary);
r.get('/monthly',    protect, c.getMonthlyReport);
r.get('/break-even', protect, c.getBreakEvenAnalysis);
r.get('/daily-log',  protect, c.getVehicleDailyLog);
module.exports = r;`,
};

Object.entries(routes).forEach(([file, content]) => write(`server/routes/${file}`, content));

// ── server.js ─────────────────────────────────────────────────────────────────
write('server/server.js', `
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
`);

log('Backend files complete');

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 4 — SEED DATA (7 real vehicles from your Excel + full test dataset)
// ═══════════════════════════════════════════════════════════════════════════════
head('[4/7] Writing seed data');

write('server/seeders/seedData.js', `
/**
 * VC2 Seed Data
 * Matches exactly the 7 vehicles from your Excel logbook.
 * Run:  node seeders/runSeed.js
 */

// ── USERS ──────────────────────────────────────────────────────────────────────
exports.users = [
  { username: 'admin',    email: 'admin@vc2fleet.com',    password: 'Admin@123',   role: 'admin'    },
  { username: 'operator', email: 'operator@vc2fleet.com', password: 'Operator@123',role: 'operator' },
];

// ── VEHICLES (7 cars from Excel) ──────────────────────────────────────────────
exports.vehicles = [
  {
    registrationNumber: 'GJ01AB1234',
    model: 'Innova Crysta 2.4V MT',
    year: 2022, color: 'Pearl White', seatingCapacity: 7,
    fuelType: 'diesel', purchaseDate: '2022-03-15',
    purchasePrice: 2450000, currentOdometer: 56970,
    status: 'available',
    hasEmi: true, emiLoanAmount: 1800000, emiInterestRate: 8.5,
    emiTenureMonths: 48, emiStartDate: '2022-04-01', emiPaidInstallments: 24,
    notes: 'Primary airport transfer vehicle',
  },
  {
    registrationNumber: 'GJ01CD5678',
    model: 'HyCross VX 8-Seater',
    year: 2023, color: 'Platinum White', seatingCapacity: 8,
    fuelType: 'hybrid', purchaseDate: '2023-06-10',
    purchasePrice: 3200000, currentOdometer: 38450,
    status: 'available',
    hasEmi: true, emiLoanAmount: 2500000, emiInterestRate: 8.0,
    emiTenureMonths: 60, emiStartDate: '2023-07-01', emiPaidInstallments: 9,
    notes: 'Corporate group bookings — 8 pax',
  },
  {
    registrationNumber: 'GJ01EF9012',
    model: 'Toyota Fortuner 2.8 4x4',
    year: 2022, color: 'Phantom Brown', seatingCapacity: 7,
    fuelType: 'diesel', purchaseDate: '2022-08-20',
    purchasePrice: 4100000, currentOdometer: 42300,
    status: 'rented',
    hasEmi: true, emiLoanAmount: 3200000, emiInterestRate: 9.0,
    emiTenureMonths: 60, emiStartDate: '2022-09-01', emiPaidInstallments: 18,
    notes: 'Premium tier — Fortuner',
  },
  {
    registrationNumber: 'GJ01GH3456',
    model: 'Rumion V MT 7-Str',
    year: 2023, color: 'Silver Metallic', seatingCapacity: 7,
    fuelType: 'petrol', purchaseDate: '2023-01-05',
    purchasePrice: 1450000, currentOdometer: 29800,
    status: 'available',
    hasEmi: false,
    notes: 'Budget tier — Rumion White',
  },
  {
    registrationNumber: 'GJ01IJ7890',
    model: 'Rumion V MT 7-Str (Blue)',
    year: 2023, color: 'Blue Metallic', seatingCapacity: 7,
    fuelType: 'petrol', purchaseDate: '2023-02-18',
    purchasePrice: 1480000, currentOdometer: 18200,
    status: 'available',
    hasEmi: false,
    notes: 'Budget tier — Rumion Blue',
  },
  {
    registrationNumber: 'GJ01KL2345',
    model: 'HyCross Hybrid VX 8S',
    year: 2024, color: 'Celestial Black', seatingCapacity: 8,
    fuelType: 'hybrid', purchaseDate: '2024-01-12',
    purchasePrice: 3350000, currentOdometer: 12400,
    status: 'available',
    hasEmi: true, emiLoanAmount: 2800000, emiInterestRate: 8.25,
    emiTenureMonths: 60, emiStartDate: '2024-02-01', emiPaidInstallments: 2,
    notes: 'Newest hybrid — premium group bookings',
  },
  {
    registrationNumber: 'GJ01MN6789',
    model: 'Urban Cruiser Hyryder',
    year: 2023, color: 'Enticing Silver', seatingCapacity: 5,
    fuelType: 'hybrid', purchaseDate: '2023-09-01',
    purchasePrice: 1920000, currentOdometer: 24500,
    status: 'maintenance',
    hasEmi: true, emiLoanAmount: 1500000, emiInterestRate: 8.75,
    emiTenureMonths: 36, emiStartDate: '2023-10-01', emiPaidInstallments: 6,
    notes: 'Compact SUV — city transfers',
  },
];

// ── DRIVERS ───────────────────────────────────────────────────────────────────
exports.drivers = [
  { name: 'Ramesh Patel',   phone: '9876543210', licenseNumber: 'GJ0120200012345', licenseExpiry: '2027-06-30', address: 'Ahmedabad, Gujarat', standardRate: 200, overtimeRate: 300, standardHours: 12, status: 'available' },
  { name: 'Suresh Sharma',  phone: '9765432109', licenseNumber: 'GJ0119990023456', licenseExpiry: '2026-12-31', address: 'Gandhinagar, Gujarat', standardRate: 200, overtimeRate: 300, standardHours: 12, status: 'available' },
  { name: 'Vikram Singh',   phone: '9654321098', licenseNumber: 'GJ0120180034567', licenseExpiry: '2025-09-15', address: 'Surat, Gujarat', standardRate: 220, overtimeRate: 330, standardHours: 12, status: 'on-trip'   },
  { name: 'Mukesh Joshi',   phone: '9543210987', licenseNumber: 'GJ0120210045678', licenseExpiry: '2028-03-20', address: 'Ahmedabad, Gujarat', standardRate: 200, overtimeRate: 300, standardHours: 12, status: 'available' },
  { name: 'Dinesh Kumar',   phone: '9432109876', licenseNumber: 'GJ0120160056789', licenseExpiry: '2026-07-10', address: 'Vadodara, Gujarat', standardRate: 180, overtimeRate: 270, standardHours: 12, status: 'available' },
  { name: 'Harish Verma',   phone: '9321098765', licenseNumber: 'GJ0120220067890', licenseExpiry: '2029-01-25', address: 'Ahmedabad, Gujarat', standardRate: 220, overtimeRate: 330, standardHours: 12, status: 'available' },
];

// ── CLIENTS ───────────────────────────────────────────────────────────────────
exports.clients = [
  { name: 'Indian Railways',          phone: '7900000001', email: 'booking@indianrailways.gov.in', vendorType: 'Railway',   address: 'Railway Station, Ahmedabad', gstNumber: '24AAACI0000A1Z5' },
  { name: 'Gujral Enterprises',       phone: '9800000002', email: 'gujral@gujralent.com',          vendorType: 'Corporate', address: 'SG Highway, Ahmedabad'      },
  { name: 'Adani Group Travel',       phone: '9700000003', email: 'travel@adanigroup.com',          vendorType: 'Corporate', address: 'Shantigram, Ahmedabad',      gstNumber: '24AABCA0472L1ZP' },
  { name: 'Hotel Grand Hyatt',        phone: '7900000004', email: 'concierge@grandhyatt.com',       vendorType: 'Hotel',     address: 'Judges Bungalow Rd, Ahmedabad' },
  { name: 'Torrent Pharmaceuticals',  phone: '9600000005', email: 'fleet@torrentpharma.com',        vendorType: 'Corporate', address: 'Torrent House, Ahmedabad',   gstNumber: '24AABCT1234M1ZE' },
  { name: 'Walk-in Customer',         phone: '9000000006', email: null,                             vendorType: 'Individual',address: 'Ahmedabad, Gujarat' },
];

// ── BOOKINGS (one per vehicle for the test month) ────────────────────────────
// vehicleIdx and clientIdx are 0-based references to the arrays above
exports.bookingTemplates = [
  { vehicleIdx: 0, clientIdx: 0, rentalType: 'daily',    rate: 3500,  startDate: '2026-03-01', notes: 'Innova for Railway staff transfers' },
  { vehicleIdx: 1, clientIdx: 2, rentalType: 'monthly',  rate: 90000, startDate: '2026-03-01', notes: 'HyCross monthly corporate contract' },
  { vehicleIdx: 2, clientIdx: 3, rentalType: 'daily',    rate: 5500,  startDate: '2026-03-01', notes: 'Fortuner hotel guest transfers' },
  { vehicleIdx: 3, clientIdx: 1, rentalType: 'daily',    rate: 2500,  startDate: '2026-03-01', notes: 'Rumion White daily contract' },
  { vehicleIdx: 4, clientIdx: 1, rentalType: 'daily',    rate: 2500,  startDate: '2026-03-01', notes: 'Rumion Blue daily contract' },
  { vehicleIdx: 5, clientIdx: 4, rentalType: 'monthly',  rate: 95000, startDate: '2026-03-01', notes: 'HyCross Hybrid premium monthly' },
  { vehicleIdx: 6, clientIdx: 5, rentalType: 'per-km',   rate: 18,    startDate: '2026-03-01', notes: 'Hyryder per-km walk-in' },
];

// ── TRIPS (realistic March 2026 logbook entries) ──────────────────────────────
// bookingIdx: 0-based index into bookingTemplates
exports.tripTemplates = [
  // Innova Crysta — Railway trips
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-01T10:00:00', endDateTime:'2026-03-01T22:00:00', startOdometer:56764, endOdometer:56970, journeyFrom:'Ahmedabad Rly Station', journeyTo:'Gandhinagar Secretariat' },
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-02T11:00:00', endDateTime:'2026-03-02T23:00:00', startOdometer:56970, endOdometer:57180, journeyFrom:'Ahmedabad Rly Station', journeyTo:'Sabarmati Ashram' },
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-07T09:00:00', endDateTime:'2026-03-07T21:30:00', startOdometer:57180, endOdometer:57420, journeyFrom:'Kalupur Station',       journeyTo:'Kevadia Colony' },
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-14T09:30:00', endDateTime:'2026-03-14T21:00:00', startOdometer:57420, endOdometer:57600, journeyFrom:'Ahmedabad Rly Station', journeyTo:'Anand' },

  // HyCross VX — Adani monthly
  { bookingIdx:1, driverIdx:1, startDateTime:'2026-03-03T08:00:00', endDateTime:'2026-03-03T20:00:00', startOdometer:38450, endOdometer:38620, journeyFrom:'Shantigram',           journeyTo:'Mundra Port' },
  { bookingIdx:1, driverIdx:1, startDateTime:'2026-03-10T07:30:00', endDateTime:'2026-03-10T22:00:00', startOdometer:38620, endOdometer:38900, journeyFrom:'Adani HQ Ahmedabad',   journeyTo:'Hazira Port Surat' },
  { bookingIdx:1, driverIdx:1, startDateTime:'2026-03-18T09:00:00', endDateTime:'2026-03-18T19:30:00', startOdometer:38900, endOdometer:39050, journeyFrom:'Adani HQ',             journeyTo:'Gandhinagar GIFT City' },

  // Fortuner — Hotel Grand Hyatt
  { bookingIdx:2, driverIdx:2, startDateTime:'2026-03-05T14:00:00', endDateTime:'2026-03-05T22:30:00', startOdometer:42300, endOdometer:42480, journeyFrom:'Hotel Grand Hyatt',    journeyTo:'Ahmedabad Airport' },
  { bookingIdx:2, driverIdx:2, startDateTime:'2026-03-12T06:00:00', endDateTime:'2026-03-12T20:00:00', startOdometer:42480, endOdometer:42750, journeyFrom:'Ahmedabad Airport',    journeyTo:'Udaipur City Palace' },
  { bookingIdx:2, driverIdx:2, startDateTime:'2026-03-20T10:00:00', endDateTime:'2026-03-20T23:45:00', startOdometer:42750, endOdometer:42990, journeyFrom:'Hotel Grand Hyatt',    journeyTo:'Dwarka Temple' },

  // Rumion White — Gujral daily
  { bookingIdx:3, driverIdx:3, startDateTime:'2026-03-07T13:00:00', endDateTime:'2026-03-08T00:15:00', startOdometer:29800, endOdometer:29856, journeyFrom:'Gujral Office SG Hwy', journeyTo:'Unjha' },
  { bookingIdx:3, driverIdx:3, startDateTime:'2026-03-15T10:00:00', endDateTime:'2026-03-15T22:00:00', startOdometer:29856, endOdometer:29960, journeyFrom:'Gujral Office',        journeyTo:'Mehsana' },

  // Rumion Blue — Gujral daily
  { bookingIdx:4, driverIdx:4, startDateTime:'2026-03-08T09:00:00', endDateTime:'2026-03-08T21:30:00', startOdometer:18200, endOdometer:18380, journeyFrom:'Gujral Office',        journeyTo:'Himmatnagar' },
  { bookingIdx:4, driverIdx:4, startDateTime:'2026-03-16T08:30:00', endDateTime:'2026-03-16T20:00:00', startOdometer:18380, endOdometer:18540, journeyFrom:'Gujral Office',        journeyTo:'Palanpur' },

  // HyCross Hybrid — Torrent monthly
  { bookingIdx:5, driverIdx:5, startDateTime:'2026-03-04T08:00:00', endDateTime:'2026-03-04T19:00:00', startOdometer:12400, endOdometer:12550, journeyFrom:'Torrent Pharma',       journeyTo:'Vadodara Plant' },
  { bookingIdx:5, driverIdx:5, startDateTime:'2026-03-11T07:00:00', endDateTime:'2026-03-11T21:00:00', startOdometer:12550, endOdometer:12780, journeyFrom:'Torrent Pharma',       journeyTo:'Bharuch' },
  { bookingIdx:5, driverIdx:5, startDateTime:'2026-03-19T09:00:00', endDateTime:'2026-03-19T20:30:00', startOdometer:12780, endOdometer:12920, journeyFrom:'Torrent Pharma HQ',    journeyTo:'Ankleshwar' },

  // Hyryder — per-km walk-in
  { bookingIdx:6, driverIdx:0, startDateTime:'2026-03-06T10:00:00', endDateTime:'2026-03-06T17:00:00', startOdometer:24500, endOdometer:24640, journeyFrom:'Ahmedabad City',       journeyTo:'Akshardham Gandhinagar' },
  { bookingIdx:6, driverIdx:0, startDateTime:'2026-03-13T09:00:00', endDateTime:'2026-03-13T19:00:00', startOdometer:24640, endOdometer:24800, journeyFrom:'Ahmedabad City',       journeyTo:'Nal Sarovar' },
];

// ── EXPENSES (fuel fill-ups + maintenance from the Excel) ─────────────────────
// vehicleIdx references vehicles array above
exports.expenseTemplates = [
  // Innova fuel (45L = ₹4140 as per your Excel row March 13)
  { vehicleIdx:0, category:'fuel',      amount:4140, fuelLitres:45, fuelPricePerLitre:92, date:'2026-03-13', description:'Diesel fill-up — HPCL Pump', vendor:'HPCL Navrangpura' },
  { vehicleIdx:0, category:'fuel',      amount:2760, fuelLitres:30, fuelPricePerLitre:92, date:'2026-03-01', description:'Diesel fill-up start of month',  vendor:'BPCL Kalupur' },
  // Innova servicing
  { vehicleIdx:0, category:'servicing', amount:5500, date:'2026-03-10', description:'30,000 km service — oil + filter change', vendor:'Toyota Service Ahmedabad', invoiceNumber:'TSA-2026-0310' },

  // HyCross fuel
  { vehicleIdx:1, category:'fuel',      amount:3200, fuelLitres:40, fuelPricePerLitre:80, date:'2026-03-05', description:'Petrol top-up hybrid', vendor:'Indian Oil SG Hwy' },
  { vehicleIdx:1, category:'fuel',      amount:2400, fuelLitres:30, fuelPricePerLitre:80, date:'2026-03-15', description:'Petrol hybrid top-up',  vendor:'Indian Oil Sola' },

  // Fortuner fuel
  { vehicleIdx:2, category:'fuel',      amount:5060, fuelLitres:55, fuelPricePerLitre:92, date:'2026-03-08', description:'Diesel full tank', vendor:'HPCL Navarangpura' },
  { vehicleIdx:2, category:'repair',    amount:3200, date:'2026-03-04', description:'Front tyre replacement — left', vendor:'Ceat Tyre Centre', invoiceNumber:'CTC-2026-044' },
  { vehicleIdx:2, category:'insurance', amount:12000, date:'2026-03-01', description:'Comprehensive insurance renewal', vendor:'TATA AIG', invoiceNumber:'TATA-INS-2026-F' },

  // Rumion White fuel
  { vehicleIdx:3, category:'fuel',      amount:2300, fuelLitres:25, fuelPricePerLitre:92, date:'2026-03-07', description:'Diesel fill-up', vendor:'BPCL SG Hwy' },

  // Rumion Blue fuel
  { vehicleIdx:4, category:'fuel',      amount:1840, fuelLitres:20, fuelPricePerLitre:92, date:'2026-03-08', description:'Diesel fill-up', vendor:'HPCL Bopal' },

  // HyCross Hybrid fuel
  { vehicleIdx:5, category:'fuel',      amount:2000, fuelLitres:25, fuelPricePerLitre:80, date:'2026-03-06', description:'Hybrid petrol', vendor:'Indian Oil Prahlad Nagar' },

  // Hyryder fuel
  { vehicleIdx:6, category:'fuel',      amount:1600, fuelLitres:20, fuelPricePerLitre:80, date:'2026-03-06', description:'Hybrid petrol top-up', vendor:'Indian Oil Bodakdev' },
  { vehicleIdx:6, category:'servicing', amount:4800, date:'2026-03-02', description:'First free service at 20,000 km', vendor:'Toyota Service Ahmedabad', invoiceNumber:'TSA-2026-0302' },
];
`);

write('server/seeders/runSeed.js', `
/**
 * VC2 Database Seeder
 * Run from the server/ directory:
 *   node seeders/runSeed.js
 *
 * This will:
 *  1. Sync all models (create tables)
 *  2. Insert 7 vehicles, 6 drivers, 6 clients
 *  3. Create 7 bookings (one per vehicle)
 *  4. Insert 18 completed trips with calculated financials
 *  5. Insert fuel + maintenance expenses
 *  6. Generate EMI payment schedules
 */

require('dotenv').config();
const { sequelize, User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment } = require('../models');
const { calculateEMI, calculateTripEarnings, calculateDriverCost } = require('../utils/calculations');
const { getDaysBetween } = require('../utils/dateHelpers');
const seed = require('./seedData');

async function run() {
  console.log('\\n🌱  VC2 Seeder starting...');

  // 1. Sync schema
  await sequelize.sync({ force: true });
  console.log('✅  Tables created (force sync)');

  // 2. Users
  for (const u of seed.users) await User.create(u);
  console.log('✅  Users seeded');

  // 3. Vehicles + EMI schedules
  const vehicles = [];
  for (const v of seed.vehicles) {
    const data = { ...v };
    if (data.hasEmi) {
      data.emiMonthlyInstallment = calculateEMI(data.emiLoanAmount, data.emiInterestRate, data.emiTenureMonths);
    }
    const veh = await Vehicle.create(data);
    if (veh.hasEmi) {
      const schedule = [];
      for (let i = 1; i <= veh.emiTenureMonths; i++) {
        const d = new Date(veh.emiStartDate);
        d.setMonth(d.getMonth() + i - 1);
        const isPaid = i <= veh.emiPaidInstallments;
        schedule.push({
          vehicleId: veh.id, installmentNumber: i,
          amount: veh.emiMonthlyInstallment,
          dueDate: d.toISOString().split('T')[0],
          status: isPaid ? 'paid' : (d < new Date() ? 'overdue' : 'pending'),
          paidDate: isPaid ? d.toISOString().split('T')[0] : null,
        });
      }
      await EMIPayment.bulkCreate(schedule);
    }
    vehicles.push(veh);
  }
  console.log('✅  Vehicles + EMI schedules seeded (', vehicles.length, 'vehicles )');

  // 4. Drivers
  const drivers = [];
  for (const d of seed.drivers) drivers.push(await Driver.create(d));
  console.log('✅  Drivers seeded');

  // 5. Clients
  const clients = [];
  for (const c of seed.clients) clients.push(await Client.create(c));
  console.log('✅  Clients seeded');

  // 6. Bookings
  const bookings = [];
  for (const b of seed.bookingTemplates) {
    bookings.push(await Booking.create({
      vehicleId: vehicles[b.vehicleIdx].id,
      clientId:  clients[b.clientIdx].id,
      rentalType: b.rentalType,
      rate: b.rate,
      startDate: b.startDate,
      status: 'active',
      notes: b.notes,
    }));
  }
  console.log('✅  Bookings seeded');

  // 7. Trips (completed, with calculations)
  let tripCount = 0;
  for (const tmpl of seed.tripTemplates) {
    const booking = bookings[tmpl.bookingIdx];
    const driver  = drivers[tmpl.driverIdx];
    const distKm  = tmpl.endOdometer - tmpl.startOdometer;
    const tripData = { ...tmpl, distanceKm: distKm, endDateTime: tmpl.endDateTime };

    const earnings = calculateTripEarnings(
      { rentalType: booking.rentalType, rate: booking.rate },
      { distanceKm: distKm, startDateTime: tmpl.startDateTime, endDateTime: tmpl.endDateTime }
    );
    const { driverCost, overtimeHours } = calculateDriverCost(
      { startDateTime: tmpl.startDateTime, endDateTime: tmpl.endDateTime },
      driver
    );
    const durationHours = (new Date(tmpl.endDateTime) - new Date(tmpl.startDateTime)) / 3600000;

    await Trip.create({
      bookingId:     booking.id,
      driverId:      driver.id,
      journeyFrom:   tmpl.journeyFrom,
      journeyTo:     tmpl.journeyTo,
      startDateTime: tmpl.startDateTime,
      endDateTime:   tmpl.endDateTime,
      startOdometer: tmpl.startOdometer,
      endOdometer:   tmpl.endOdometer,
      distanceKm:    distKm,
      durationHours: +durationHours.toFixed(2),
      overtimeHours,
      earnings,
      driverCost,
      status: 'completed',
    });

    // Create driver-payment expense
    await Expense.create({
      vehicleId:   vehicles[seed.bookingTemplates[tmpl.bookingIdx].vehicleIdx].id,
      category:    'driver-payment',
      amount:      driverCost,
      date:        tmpl.endDateTime.split('T')[0],
      description: 'Driver pay — ' + driver.name,
    });

    // Update vehicle odometer
    await Vehicle.update(
      { currentOdometer: tmpl.endOdometer },
      { where: { id: vehicles[seed.bookingTemplates[tmpl.bookingIdx].vehicleIdx].id } }
    );

    tripCount++;
  }
  console.log('✅  Trips seeded (' + tripCount + ' completed trips)');

  // 8. Fuel + maintenance expenses
  for (const e of seed.expenseTemplates) {
    await Expense.create({
      vehicleId:         vehicles[e.vehicleIdx].id,
      category:          e.category,
      amount:            e.amount,
      fuelLitres:        e.fuelLitres,
      fuelPricePerLitre: e.fuelPricePerLitre,
      date:              e.date,
      description:       e.description,
      vendor:            e.vendor,
      invoiceNumber:     e.invoiceNumber,
    });
  }
  console.log('✅  Expenses seeded');

  // 9. Summary
  const totalIncome   = seed.tripTemplates.reduce((s, t) => {
    const b = seed.bookingTemplates[t.bookingIdx];
    return s + calculateTripEarnings({ rentalType: b.rentalType, rate: b.rate }, { distanceKm: t.endOdometer - t.startOdometer, startDateTime: t.startDateTime, endDateTime: t.endDateTime });
  }, 0);

  console.log('\\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚗  VC2 Seed Complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Vehicles  :', vehicles.length);
  console.log('  Drivers   :', drivers.length);
  console.log('  Clients   :', clients.length);
  console.log('  Bookings  :', bookings.length);
  console.log('  Trips     :', tripCount);
  console.log('  Est. Income:', '₹' + totalIncome.toLocaleString('en-IN'));
  console.log('\\n  Login credentials:');
  console.log('  Admin    → admin@vc2fleet.com  / Admin@123');
  console.log('  Operator → operator@vc2fleet.com / Operator@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\\n');

  await sequelize.close();
}

run().catch(err => { console.error('❌  Seed failed:', err); process.exit(1); });
`);

log('Seed files written');

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 5 — FRONTEND SOURCE FILES
// ═══════════════════════════════════════════════════════════════════════════════
head('[5/7] Writing frontend source files');

// ── index.css — VC2 design system ────────────────────────────────────────────
write('src/index.css', `
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

:root {
  --vc2-navy:      #0d1b3e;
  --vc2-blue:      #1a3a6b;
  --vc2-accent:    #e63946;
  --vc2-gold:      #f4a261;
  --vc2-teal:      #2a9d8f;
  --vc2-green:     #2d6a4f;
  --vc2-bg:        #f0f2f8;
  --vc2-surface:   #ffffff;
  --vc2-border:    #dde3f0;
  --vc2-text:      #1a1a2e;
  --vc2-muted:     #6b7280;
  font-family: 'DM Sans', sans-serif;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--vc2-bg); color: var(--vc2-text); font-family: 'DM Sans', sans-serif; }
h1, h2, h3, h4, .display { font-family: 'Rajdhani', sans-serif; }
::-webkit-scrollbar        { width: 6px; height: 6px; }
::-webkit-scrollbar-track  { background: transparent; }
::-webkit-scrollbar-thumb  { background: var(--vc2-blue); border-radius: 3px; }
`);

// ── src/utils/formatters.js ───────────────────────────────────────────────────
write('src/utils/formatters.js', `
import { format, parseISO } from 'date-fns';

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(n||0);

export const formatDate = (d) => {
  if (!d) return '—';
  try { return format(typeof d==='string' ? parseISO(d) : d, 'dd MMM yyyy'); } catch { return d; }
};
export const formatDateTime = (d) => {
  if (!d) return '—';
  try { return format(typeof d==='string' ? parseISO(d) : d, 'dd MMM yyyy, hh:mm a'); } catch { return d; }
};
export const formatTime = (d) => {
  if (!d) return '—';
  try { return format(typeof d==='string' ? parseISO(d) : d, 'hh:mm a'); } catch { return d; }
};
export const formatKm  = (v) => \`\${parseFloat(v||0).toLocaleString('en-IN')} km\`;
export const formatHrs = (h) => { const H=Math.floor(h||0), M=Math.round(((h||0)-H)*60); return \`\${H}h \${M}m\`; };
`);

// ── src/utils/validators.js ───────────────────────────────────────────────────
write('src/utils/validators.js', `
export const required  = (v) => (v!==undefined && v!=='' && v!==null) || 'Required';
export const isEmail   = (v) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v) || 'Invalid email';
export const isPhone   = (v) => /^[6-9]\\d{9}$/.test((v||'').replace(/[^0-9]/g,'')) || 'Invalid phone';
export const isPositive= (v) => parseFloat(v)>0 || 'Must be positive';
`);

// ── services ──────────────────────────────────────────────────────────────────
write('src/services/api.js', `
import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('vc2_token');
  if (t) cfg.headers.Authorization = 'Bearer ' + t;
  return cfg;
});
api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) { localStorage.removeItem('vc2_token'); window.location.href='/login'; }
  return Promise.reject(err);
});
export default api;
`);

const svcMap = {
  'vehicleService':   ['/vehicles', '/vehicles/profitability'],
  'driverService':    ['/drivers'],
  'clientService':    ['/clients'],
  'bookingService':   ['/bookings'],
  'tripService':      ['/trips'],
  'expenseService':   ['/expenses'],
  'emiService':       ['/emi'],
  'authService':      ['/auth'],
  'analyticsService': ['/analytics'],
};

write('src/services/vehicleService.js', `import api from './api';
export const vehicleService = {
  getAll: () => api.get('/vehicles'), getById: (id) => api.get('/vehicles/'+id),
  create: (d) => api.post('/vehicles', d), update: (id,d) => api.put('/vehicles/'+id, d),
  delete: (id) => api.delete('/vehicles/'+id), getProfitability: () => api.get('/vehicles/profitability'),
};`);
write('src/services/driverService.js', `import api from './api';
export const driverService = { getAll:()=>api.get('/drivers'), getById:(id)=>api.get('/drivers/'+id), create:(d)=>api.post('/drivers',d), update:(id,d)=>api.put('/drivers/'+id,d), delete:(id)=>api.delete('/drivers/'+id) };`);
write('src/services/clientService.js', `import api from './api';
export const clientService = { getAll:()=>api.get('/clients'), getById:(id)=>api.get('/clients/'+id), create:(d)=>api.post('/clients',d), update:(id,d)=>api.put('/clients/'+id,d), delete:(id)=>api.delete('/clients/'+id) };`);
write('src/services/bookingService.js', `import api from './api';
export const bookingService = { getAll:(p)=>api.get('/bookings',{params:p}), getById:(id)=>api.get('/bookings/'+id), create:(d)=>api.post('/bookings',d), update:(id,d)=>api.put('/bookings/'+id,d) };`);
write('src/services/tripService.js', `import api from './api';
export const tripService = { getAll:(p)=>api.get('/trips',{params:p}), getById:(id)=>api.get('/trips/'+id), create:(d)=>api.post('/trips',d), complete:(id,d)=>api.put('/trips/'+id+'/complete',d) };`);
write('src/services/expenseService.js', `import api from './api';
export const expenseService = {
  getAll:(p)=>api.get('/expenses',{params:p}),
  create:(d)=>{ const f=new FormData(); Object.keys(d).forEach(k=>{ if(d[k]!==undefined) f.append(k,d[k]); }); return api.post('/expenses',f,{headers:{'Content-Type':'multipart/form-data'}}); },
  update:(id,d)=>api.put('/expenses/'+id,d), delete:(id)=>api.delete('/expenses/'+id),
};`);
write('src/services/authService.js', `import api from './api';
export const authService = { login:(d)=>api.post('/auth/login',d), register:(d)=>api.post('/auth/register',d), getMe:()=>api.get('/auth/me') };`);
write('src/services/analyticsService.js', `import api from './api';
export const analyticsService = { getDashboard:()=>api.get('/analytics/dashboard'), getMonthly:(y)=>api.get('/analytics/monthly',{params:{year:y}}), getBreakEven:()=>api.get('/analytics/break-even'), getDailyLog:(p)=>api.get('/analytics/daily-log',{params:p}) };`);

// ── context ───────────────────────────────────────────────────────────────────
write('src/context/AuthContext.jsx', `
import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const Ctx = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('vc2_token');
    if (token) {
      authService.getMe().then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem('vc2_token'))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (creds) => {
    const r = await authService.login(creds);
    localStorage.setItem('vc2_token', r.data.token);
    setUser(r.data.user);
    return r.data;
  };
  const logout = () => { localStorage.removeItem('vc2_token'); setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>{children}</Ctx.Provider>;
};

export const useAuth = () => useContext(Ctx);
`);

write('src/context/FleetContext.jsx', `
import { createContext, useContext, useState, useCallback } from 'react';
import { vehicleService } from '../services/vehicleService';
import { driverService }  from '../services/driverService';

const Ctx = createContext(null);
export const FleetProvider = ({ children }) => {
  const [vehicles, setVehicles] = useState([]);
  const [drivers,  setDrivers]  = useState([]);
  const refreshVehicles = useCallback(async () => { const r = await vehicleService.getAll(); setVehicles(r.data.data); }, []);
  const refreshDrivers  = useCallback(async () => { const r = await driverService.getAll();  setDrivers(r.data.data);  }, []);
  return <Ctx.Provider value={{ vehicles, drivers, refreshVehicles, refreshDrivers }}>{children}</Ctx.Provider>;
};
export const useFleet = () => useContext(Ctx);
`);

// ── components/layout ─────────────────────────────────────────────────────────
write('src/components/layout/Layout.jsx', `
import { Box } from '@mui/material';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useState } from 'react';

const W = 240;
const Layout = ({ children }) => {
  const [open, setOpen] = useState(true);
  return (
    <Box sx={{ display:'flex', minHeight:'100vh', bgcolor:'var(--vc2-bg)' }}>
      <Sidebar open={open} drawerWidth={W} />
      <Box sx={{ flexGrow:1, ml: open ? W+'px' : 0, transition:'margin .25s', display:'flex', flexDirection:'column' }}>
        <Navbar onMenu={() => setOpen(!open)} />
        <Box sx={{ p:3, mt:'64px', flexGrow:1 }}>{children}</Box>
      </Box>
    </Box>
  );
};
export default Layout;
`);

write('src/components/layout/Navbar.jsx', `
import { AppBar, Toolbar, IconButton, Typography, Box, Chip, Avatar } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onMenu }) => {
  const { user, logout } = useAuth();
  return (
    <AppBar position="fixed" elevation={0} sx={{ bgcolor:'var(--vc2-navy)', borderBottom:'1px solid rgba(255,255,255,0.08)', zIndex:1300 }}>
      <Toolbar sx={{ gap:2 }}>
        <IconButton color="inherit" onClick={onMenu}><MenuIcon /></IconButton>
        <Typography variant="h6" sx={{ fontFamily:'Rajdhani,sans-serif', fontWeight:700, letterSpacing:2, flexGrow:1, fontSize:20 }}>
          VC2 <Box component="span" sx={{ color:'var(--vc2-accent)', ml:0.5 }}>▸</Box> VEHICLE COMMAND CENTER
        </Typography>
        {user && (
          <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
            <Chip label={user.role.toUpperCase()} size="small" sx={{ bgcolor:'var(--vc2-accent)', color:'#fff', fontFamily:'Rajdhani', fontWeight:700 }} />
            <Avatar sx={{ width:32, height:32, bgcolor:'var(--vc2-blue)', fontSize:14, fontFamily:'Rajdhani', fontWeight:700 }}>
              {(user.username||'?')[0].toUpperCase()}
            </Avatar>
            <Typography variant="body2" sx={{ color:'rgba(255,255,255,0.8)' }}>{user.username}</Typography>
            <IconButton color="inherit" size="small" onClick={logout} title="Logout"><LogoutIcon fontSize="small" /></IconButton>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};
export default Navbar;
`);

write('src/components/layout/Sidebar.jsx', `
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Typography, Divider } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardIcon     from '@mui/icons-material/Dashboard';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon        from '@mui/icons-material/Person';
import PeopleIcon        from '@mui/icons-material/People';
import BookOnlineIcon    from '@mui/icons-material/BookOnline';
import RouteIcon         from '@mui/icons-material/Route';
import ReceiptIcon       from '@mui/icons-material/Receipt';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

const NAV = [
  { label:'Dashboard',     path:'/',          icon:<DashboardIcon /> },
  { label:'Vehicles',      path:'/vehicles',  icon:<DirectionsCarIcon /> },
  { label:'Drivers',       path:'/drivers',   icon:<PersonIcon /> },
  { label:'Clients',       path:'/clients',   icon:<PeopleIcon /> },
  { label:'Bookings',      path:'/bookings',  icon:<BookOnlineIcon /> },
  { label:'Trips / Logbook', path:'/trips',   icon:<RouteIcon /> },
  { label:'Expenses',      path:'/expenses',  icon:<ReceiptIcon /> },
  { label:'EMI Payments',  path:'/emi',       icon:<AccountBalanceIcon /> },
];

const Sidebar = ({ open, drawerWidth }) => {
  const nav = useNavigate();
  const loc = useLocation();
  return (
    <Drawer variant="persistent" open={open} sx={{
      '& .MuiDrawer-paper': { width: drawerWidth, bgcolor:'var(--vc2-navy)', color:'#fff', mt:'64px', border:'none', borderRight:'1px solid rgba(255,255,255,0.06)' }
    }}>
      <Box sx={{ p:2, pt:2.5 }}>
        <Typography variant="caption" sx={{ color:'rgba(255,255,255,0.35)', letterSpacing:2, fontFamily:'Rajdhani', fontWeight:600 }}>
          NAVIGATION
        </Typography>
      </Box>
      <Divider sx={{ borderColor:'rgba(255,255,255,0.08)' }} />
      <List sx={{ px:1, py:1 }}>
        {NAV.map(({ label, path, icon }) => {
          const active = loc.pathname === path;
          return (
            <ListItem key={path} disablePadding sx={{ mb:0.5 }}>
              <ListItemButton onClick={() => nav(path)} sx={{
                borderRadius:1.5,
                bgcolor: active ? 'var(--vc2-accent)' : 'transparent',
                '&:hover': { bgcolor: active ? 'var(--vc2-accent)' : 'rgba(255,255,255,0.06)' },
                py:1,
              }}>
                <ListItemIcon sx={{ color:'rgba(255,255,255,0.85)', minWidth:36 }}>{icon}</ListItemIcon>
                <ListItemText primary={label} primaryTypographyProps={{ fontSize:13.5, fontFamily:'DM Sans', fontWeight: active ? 600 : 400 }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
};
export default Sidebar;
`);

// ── common components ─────────────────────────────────────────────────────────
write('src/components/common/MetricCard.jsx', `
import { Card, CardContent, Typography, Box } from '@mui/material';

const MetricCard = ({ title, value, subtitle, icon, accent = false }) => (
  <Card elevation={0} sx={{
    borderRadius:2, border:'1px solid var(--vc2-border)',
    bgcolor: accent ? 'var(--vc2-navy)' : 'var(--vc2-surface)',
    color:   accent ? '#fff' : 'var(--vc2-text)',
    transition:'transform .2s, box-shadow .2s',
    '&:hover': { transform:'translateY(-2px)', boxShadow:'0 8px 24px rgba(0,0,0,0.1)' },
  }}>
    <CardContent sx={{ p:'20px !important' }}>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <Box>
          <Typography variant="caption" sx={{ textTransform:'uppercase', letterSpacing:1.5, fontWeight:600, opacity:.6, fontSize:10.5 }}>
            {title}
          </Typography>
          <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:28, lineHeight:1.1, mt:0.5 }}>
            {value}
          </Typography>
          {subtitle && <Typography variant="caption" sx={{ opacity:.6 }}>{subtitle}</Typography>}
        </Box>
        {icon && <Box sx={{ opacity:.4, fontSize:32 }}>{icon}</Box>}
      </Box>
    </CardContent>
  </Card>
);
export default MetricCard;
`);

write('src/components/common/LoadingSpinner.jsx', `
import { Box, CircularProgress, Typography } from '@mui/material';
const LoadingSpinner = ({ msg='Loading...' }) => (
  <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', p:8, gap:2 }}>
    <CircularProgress sx={{ color:'var(--vc2-blue)' }} />
    <Typography variant="body2" color="text.secondary" sx={{ fontFamily:'Rajdhani', letterSpacing:1 }}>{msg}</Typography>
  </Box>
);
export default LoadingSpinner;
`);

write('src/components/common/ConfirmDialog.jsx', `
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
const ConfirmDialog = ({ open, title='Confirm Action', message, onConfirm, onCancel }) => (
  <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:20 }}>{title}</DialogTitle>
    <DialogContent><Typography>{message}</Typography></DialogContent>
    <DialogActions sx={{ p:2, gap:1 }}>
      <Button onClick={onCancel} variant="outlined">Cancel</Button>
      <Button onClick={onConfirm} variant="contained" sx={{ bgcolor:'var(--vc2-accent)' }}>Confirm</Button>
    </DialogActions>
  </Dialog>
);
export default ConfirmDialog;
`);

write('src/components/common/DataTable.jsx', `
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination, Typography, Box } from '@mui/material';
import { useState } from 'react';

const DataTable = ({ columns=[], rows=[], emptyMessage='No records found.' }) => {
  const [page, setPage]   = useState(0);
  const [rpp,  setRpp]    = useState(10);
  const slice = rows.slice(page*rpp, page*rpp+rpp);
  return (
    <Paper elevation={0} sx={{ border:'1px solid var(--vc2-border)', borderRadius:2, overflow:'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor:'var(--vc2-navy)' }}>
              {columns.map(c => (
                <TableCell key={c.key} align={c.align||'left'} sx={{ color:'rgba(255,255,255,0.9)', fontFamily:'Rajdhani', fontWeight:600, fontSize:13, letterSpacing:.5, py:1.5, borderBottom:'none' }}>
                  {c.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {slice.length===0 ? (
              <TableRow><TableCell colSpan={columns.length}><Box sx={{ py:5, textAlign:'center' }}><Typography color="text.secondary">{emptyMessage}</Typography></Box></TableCell></TableRow>
            ) : slice.map((row,i) => (
              <TableRow key={row.id||i} hover sx={{ '&:last-child td': { border:0 }, '&:hover': { bgcolor:'rgba(26,58,107,0.04)' } }}>
                {columns.map(c => (
                  <TableCell key={c.key} align={c.align||'left'} sx={{ fontSize:13.5, py:1.2 }}>
                    {c.render ? c.render(row[c.key], row) : row[c.key]??'—'}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination component="div" count={rows.length} page={page} rowsPerPage={rpp}
        onPageChange={(_,p)=>setPage(p)} onRowsPerPageChange={e=>{setRpp(+e.target.value);setPage(0);}}
        rowsPerPageOptions={[5,10,25,50]}
      />
    </Paper>
  );
};
export default DataTable;
`);

// ── charts ────────────────────────────────────────────────────────────────────
write('src/components/charts/IncomeExpenseChart.jsx', `
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const IncomeExpenseChart = ({ data=[] }) => (
  <Paper elevation={0} sx={{ p:2.5, border:'1px solid var(--vc2-border)', borderRadius:2 }}>
    <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:16, mb:2 }}>Monthly Income vs Expenses</Typography>
    <Box sx={{ height:280 }}>
      <Bar data={{
        labels: data.map(d => MONTHS[+d.month-1]),
        datasets: [
          { label:'Income (₹)',   data:data.map(d=>d.income),   backgroundColor:'rgba(26,58,107,0.85)',  borderRadius:4 },
          { label:'Driver Cost ₹',data:data.map(d=>d.driver_cost||0),backgroundColor:'rgba(230,57,70,0.7)',borderRadius:4 },
        ]
      }} options={{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'top' } } }} />
    </Box>
  </Paper>
);
export default IncomeExpenseChart;
`);

write('src/components/charts/BreakEvenChart.jsx', `
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);
const BreakEvenChart = ({ data=[] }) => (
  <Paper elevation={0} sx={{ p:2.5, border:'1px solid var(--vc2-border)', borderRadius:2 }}>
    <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:16, mb:2 }}>Break-Even — Per Car</Typography>
    <Box sx={{ height:300 }}>
      <Bar data={{
        labels: data.map(d => d.model || d.registrationNumber),
        datasets: [
          { label:'Earnings', data:data.map(d=>+d.totalEarnings), backgroundColor:'rgba(45,106,79,0.8)',  borderRadius:4 },
          { label:'Cost',     data:data.map(d=>+d.totalExpenses + +d.emiPaid), backgroundColor:'rgba(230,57,70,0.7)', borderRadius:4 },
        ]
      }} options={{ responsive:true, maintainAspectRatio:false, indexAxis:'y', plugins:{ legend:{ position:'top' } } }} />
    </Box>
  </Paper>
);
export default BreakEvenChart;
`);

// ── pages ─────────────────────────────────────────────────────────────────────
write('src/pages/Login.jsx', `
import { useState } from 'react';
import { Box, Card, CardContent, TextField, Button, Typography, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email:'', password:'' });
  const [busy, setBusy] = useState(false);
  const [err,  setErr]  = useState('');

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await login(form); nav('/'); }
    catch (ex) { setErr(ex.response?.data?.message || 'Login failed'); }
    finally { setBusy(false); }
  };

  return (
    <Box sx={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(135deg, var(--vc2-navy) 0%, var(--vc2-blue) 100%)' }}>
      <Card sx={{ width:420, borderRadius:3, boxShadow:'0 24px 64px rgba(0,0,0,0.35)' }}>
        <CardContent sx={{ p:5 }}>
          <Box sx={{ textAlign:'center', mb:4 }}>
            <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:32, color:'var(--vc2-navy)', letterSpacing:2 }}>
              VC2
            </Typography>
            <Typography sx={{ fontFamily:'Rajdhani', fontWeight:600, fontSize:14, color:'var(--vc2-accent)', letterSpacing:3, textTransform:'uppercase' }}>
              Vehicle Command Center
            </Typography>
          </Box>
          {err && <Alert severity="error" sx={{ mb:2 }}>{err}</Alert>}
          <form onSubmit={submit}>
            <TextField fullWidth label="Email Address" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} margin="normal" required size="small" />
            <TextField fullWidth label="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} margin="normal" required size="small" />
            <Button fullWidth type="submit" variant="contained" sx={{ mt:3, py:1.5, bgcolor:'var(--vc2-navy)', fontFamily:'Rajdhani', fontWeight:700, fontSize:15, letterSpacing:1.5, '&:hover':{ bgcolor:'var(--vc2-blue)' } }} disabled={busy}>
              {busy ? <CircularProgress size={22} color="inherit" /> : 'SIGN IN'}
            </Button>
          </form>
          <Typography variant="caption" sx={{ display:'block', textAlign:'center', mt:2.5, color:'text.secondary' }}>
            Admin: admin@vc2fleet.com / Admin@123
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};
export default Login;
`);

write('src/pages/Dashboard.jsx', `
import { useState, useEffect } from 'react';
import { Grid, Typography, Box, Divider } from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import TrendingUpIcon    from '@mui/icons-material/TrendingUp';
import TrendingDownIcon  from '@mui/icons-material/TrendingDown';
import PersonIcon        from '@mui/icons-material/Person';
import RouteIcon         from '@mui/icons-material/Route';
import MetricCard        from '../components/common/MetricCard';
import LoadingSpinner    from '../components/common/LoadingSpinner';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import BreakEvenChart    from '../components/charts/BreakEvenChart';
import { analyticsService } from '../services/analyticsService';
import { formatCurrency } from '../utils/formatters';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakEven, setBreakEven] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getDashboard(),
      analyticsService.getMonthly(new Date().getFullYear()),
      analyticsService.getBreakEven(),
    ]).then(([s,m,b]) => {
      setSummary(s.data.data); setMonthly(m.data.data); setBreakEven(b.data.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner msg="Initialising command center..." />;

  const profit = summary?.netProfit ?? 0;

  return (
    <Box>
      <Box sx={{ mb:3 }}>
        <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:26, color:'var(--vc2-navy)', letterSpacing:1 }}>
          COMMAND DASHBOARD
        </Typography>
        <Typography variant="body2" color="text.secondary">Live fleet overview — all figures in INR</Typography>
      </Box>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Total Revenue"      value={formatCurrency(summary?.totalIncome)}   icon={<TrendingUpIcon  fontSize="inherit"/>} accent /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Total Expenses"     value={formatCurrency(summary?.totalExpenses)} icon={<TrendingDownIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Net Profit"         value={formatCurrency(profit)}                 icon={profit>=0?<TrendingUpIcon fontSize="inherit"/>:<TrendingDownIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Pending EMI"        value={formatCurrency(summary?.pendingEMI)}    icon={<TrendingDownIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Available Vehicles" value={summary?.availableVehicles??0}          icon={<DirectionsCarIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="On Rent"            value={summary?.rentedVehicles??0}             icon={<DirectionsCarIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Available Drivers"  value={summary?.availableDrivers??0}           icon={<PersonIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Active Trips"       value={summary?.ongoingTrips??0}               icon={<RouteIcon fontSize="inherit"/>} /></Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}><IncomeExpenseChart data={monthly} /></Grid>
        <Grid item xs={12} md={5}><BreakEvenChart     data={breakEven} /></Grid>
      </Grid>
    </Box>
  );
};
export default Dashboard;
`);

write('src/pages/Vehicles.jsx', `
import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable     from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { vehicleService } from '../services/vehicleService';
import { formatCurrency, formatKm } from '../utils/formatters';

const SC = { available:'success', rented:'warning', maintenance:'error' };

const Vehicles = () => {
  const [rows, setRows]   = useState([]);
  const [busy, setBusy]   = useState(true);
  useEffect(() => { vehicleService.getAll().then(r=>setRows(r.data.data)).finally(()=>setBusy(false)); }, []);

  const cols = [
    { key:'registrationNumber', label:'Reg. No.',  render:v=><strong>{v}</strong> },
    { key:'model',              label:'Model' },
    { key:'year',               label:'Year' },
    { key:'fuelType',           label:'Fuel',      render:v=>v?.toUpperCase() },
    { key:'seatingCapacity',    label:'Seats',     align:'center' },
    { key:'currentOdometer',    label:'Odometer',  render:v=>formatKm(v), align:'right' },
    { key:'status',             label:'Status',    render:v=><Chip label={v} color={SC[v]||'default'} size="small" /> },
    { key:'hasEmi',             label:'EMI',       render:v=><Chip label={v?'YES':'NO'} color={v?'warning':'default'} size="small" variant="outlined" /> },
  ];

  if (busy) return <LoadingSpinner msg="Loading vehicles..." />;
  return (
    <Box>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:3 }}>
        <Box>
          <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:24, color:'var(--vc2-navy)' }}>VEHICLES ({rows.length})</Typography>
          <Typography variant="caption" color="text.secondary">All 7 registered fleet vehicles</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon/>} sx={{ bgcolor:'var(--vc2-navy)', fontFamily:'Rajdhani', fontWeight:600, letterSpacing:1 }}>
          ADD VEHICLE
        </Button>
      </Box>
      <DataTable columns={cols} rows={rows} emptyMessage="No vehicles found." />
    </Box>
  );
};
export default Vehicles;
`);

// stub remaining pages
const stubs = {
  'Drivers':     'Drivers',
  'Clients':     'Clients',
  'Bookings':    'Bookings',
  'Trips':       'Trips / Logbook',
  'Expenses':    'Expenses',
  'EMIPayments': 'EMI Payments',
};
Object.entries(stubs).forEach(([name, label]) => {
  write(`src/pages/${name}.jsx`, `
import { Box, Typography } from '@mui/material';
const ${name} = () => (
  <Box>
    <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:24, color:'var(--vc2-navy)', mb:1 }}>${label.toUpperCase()}</Typography>
    <Typography color="text.secondary">Connect to the API and build your UI here.</Typography>
  </Box>
);
export default ${name};
`);
});

// ── App.jsx ───────────────────────────────────────────────────────────────────
write('src/App.jsx', `
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FleetProvider } from './context/FleetContext';
import Layout       from './components/layout/Layout';
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import Vehicles     from './pages/Vehicles';
import Drivers      from './pages/Drivers';
import Clients      from './pages/Clients';
import Bookings     from './pages/Bookings';
import Trips        from './pages/Trips';
import Expenses     from './pages/Expenses';
import EMIPayments  from './pages/EMIPayments';

const theme = createTheme({
  palette: { primary: { main:'#1a3a6b' }, secondary: { main:'#e63946' } },
  typography: { fontFamily:'"DM Sans", sans-serif' },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform:'none', fontWeight:600 } } },
  },
});

const Guard = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster position="top-right" toastOptions={{ duration:3000, style:{ fontFamily:'DM Sans' } }} />
      <AuthProvider>
        <FleetProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/*" element={
                <Guard>
                  <Layout>
                    <Routes>
                      <Route path="/"         element={<Dashboard />} />
                      <Route path="/vehicles" element={<Vehicles />} />
                      <Route path="/drivers"  element={<Drivers />} />
                      <Route path="/clients"  element={<Clients />} />
                      <Route path="/bookings" element={<Bookings />} />
                      <Route path="/trips"    element={<Trips />} />
                      <Route path="/expenses" element={<Expenses />} />
                      <Route path="/emi"      element={<EMIPayments />} />
                    </Routes>
                  </Layout>
                </Guard>
              } />
            </Routes>
          </BrowserRouter>
        </FleetProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
`);

// ── main.jsx ──────────────────────────────────────────────────────────────────
write('src/main.jsx', `
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
);
`);

log('Frontend files complete');

// ═══════════════════════════════════════════════════════════════════════════════
// STEP 6 — INSTALL DEPENDENCIES
// ═══════════════════════════════════════════════════════════════════════════════
head('[6/7] Installing frontend dependencies');
run(`${NPM} install @mui/material @mui/icons-material @emotion/react @emotion/styled axios react-router-dom chart.js react-chartjs-2 date-fns react-hot-toast`);
run(`${NPM} install --save-dev @vitejs/plugin-react`);

head('[7/7] Installing backend dependencies');
run(`${NPM} install`, path.join(ROOT, 'server'));

// ═══════════════════════════════════════════════════════════════════════════════
// DONE
// ═══════════════════════════════════════════════════════════════════════════════
console.log(`
${C.bold}${C.cyan}
╔═══════════════════════════════════════════════════╗
║   VC2 — Vehicle Command Center                   ║
║   Setup Complete! ✅                              ║
╚═══════════════════════════════════════════════════╝
${C.reset}
${C.yellow}NEXT STEPS:${C.reset}

  1. Setup PostgreSQL and create the database:
     ${C.green}createdb vc2_fleet${C.reset}
     Then edit  ${C.cyan}server/.env${C.reset}  with your DB credentials.

  2. Start the backend (new terminal):
     ${C.green}cd server${C.reset}
     ${C.green}npm run dev${C.reset}

  3. Run the seed data (AFTER backend is running & DB connected):
     ${C.green}cd server && node seeders/runSeed.js${C.reset}
     This loads 7 vehicles, 6 drivers, 6 clients,
     7 bookings, 18 completed trips + all expenses.

  4. Start the frontend:
     ${C.green}npm run dev${C.reset}

  5. Open in browser:
     ${C.cyan}http://localhost:3000${C.reset}

  6. Login credentials:
     Admin    →  admin@vc2fleet.com    /  Admin@123
     Operator →  operator@vc2fleet.com /  Operator@123

${C.yellow}Project structure:${C.reset}
  VC2/
  ├── src/               ← Vite + React frontend
  ├── server/            ← Node + Express + PostgreSQL API
  │   └── seeders/       ← Seed data (7 real fleet vehicles)
  └── setup.js           ← This script (can be deleted)

${C.yellow}Logbook fields mapped (Excel → Software):${C.reset}
  DATE          → trip.startDateTime
  HOURS OUT/IN  → trip.startDateTime / endDateTime
  TOTAL HOURS   → trip.durationHours  [auto-calculated]
  VENDOR        → booking → client.name
  FROM / TO     → trip.journeyFrom / journeyTo
  ODO START/END → trip.startOdometer / endOdometer
  DISTANCE KM   → trip.distanceKm    [auto-calculated]
  DRIVER        → trip → driver.name
  FUEL AMOUNT   → expense.amount     [category: fuel]
  FUEL LITRES   → expense.fuelLitres
  CAR EXPENSE   → expense.amount     [category: repair/servicing]
  TOTAL EARN    → trip.earnings      [auto-calculated]
`);
