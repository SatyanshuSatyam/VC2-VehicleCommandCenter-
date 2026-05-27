# Fleet Management System - Complete Learning Guide

## Build a Production-Grade Application from Scratch

### Your Personal Roadmap to PERN Stack Mastery (PostgreSQL + Express + React + Node)

---

## 📚 Table of Contents

1. [Introduction](#introduction)
2. [Tech Stack Overview](#tech-stack-overview)
3. [Complete Project Structure](#complete-project-structure)
4. [Backend Implementation Guide](#backend-implementation-guide)
5. [Frontend Implementation Guide](#frontend-implementation-guide)
6. [Learning Path (50-Day Plan)](#learning-path)
7. [Testing Strategy](#testing-strategy)
8. [Deployment Guide](#deployment-guide)

---

## Introduction

Welcome to your learning journey! This guide will help you build a production-grade Fleet Management System from scratch using PostgreSQL. You'll learn by **doing** - I provide the structure and requirements, and you implement the logic.

### What You'll Build

A complete web application to manage a 10-vehicle rental fleet with:
- ✅ Vehicle inventory management with EMI tracking
- ✅ Three rental models (Monthly, Daily, Per-kilometer)
- ✅ Driver management with automatic overtime calculation
- ✅ Trip tracking with earnings calculation
- ✅ Expense tracking per vehicle
- ✅ Financial dashboard with break-even analysis
- ✅ Income vs Expense graphs with ACID transaction guarantees

### Learning Approach

- **I provide**: File names, function signatures, and what needs to be accomplished
- **You implement**: The actual logic, business rules, validations, and error handling
- **We progress**: From simple to complex, building knowledge incrementally

---

## Tech Stack Overview

### Why These Technologies?

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Language** | JavaScript (ES6+) | Easier to learn, faster iteration |
| **Backend** | Node.js + Express.js | Industry standard, large ecosystem |
| **Database** | PostgreSQL 14+ | ACID compliance, perfect for financial data |
| **ORM** | Sequelize 6+ | Makes SQL feel like JavaScript |
| **Frontend** | React.js | Component-based, reusable code |
| **UI Library** | Material-UI (MUI) | Professional, responsive by default |
| **Charts** | Chart.js | Simple, powerful, customizable |
| **Auth** | JWT + bcrypt | Secure, stateless authentication |

### Why PostgreSQL Over Other Databases?

**Critical for Financial Applications:**
- ✅ **ACID Transactions** - All operations succeed together or fail together
- ✅ **Foreign Keys** - Database prevents orphaned records automatically
- ✅ **Data Integrity** - Constraints enforced at database level
- ✅ **Better Analytics** - Complex JOINs outperform aggregation pipelines
- ✅ **Production Ready** - Used by Instagram, Spotify, Apple

**Example Transaction Safety:**
```javascript
// PostgreSQL with Sequelize - All or nothing
await sequelize.transaction(async (t) => {
  await Trip.create(data, { transaction: t });
  await Vehicle.update({ status: 'rented' }, { where: { id }, transaction: t });
  await Driver.update({ status: 'on-trip' }, { where: { id }, transaction: t });
  // If ANY step fails, ALL rollback automatically
});
```

---

## Complete Project Structure

```
fleet-management-system/
│
├── server/                          # Backend (Node.js + Express + PostgreSQL)
│   ├── config/
│   │   └── database.js              # Sequelize connection to PostgreSQL
│   │
│   ├── models/                      # Sequelize models (database tables)
│   │   ├── index.js                 # Model associations ⭐ CRITICAL
│   │   ├── User.js                  # Authentication
│   │   ├── Vehicle.js               # Vehicle with EMI fields
│   │   ├── Driver.js                # Driver with rates
│   │   ├── Client.js                # Customer information
│   │   ├── Booking.js               # Rental contracts
│   │   ├── Trip.js                  # Trip records with calculations
│   │   ├── Expense.js               # Vehicle expenses
│   │   └── EMIPayment.js            # EMI payment tracking
│   │
│   ├── migrations/                  # Database version control ⭐ NEW
│   │   ├── 001-create-users.js
│   │   ├── 002-create-vehicles.js
│   │   ├── 003-create-drivers.js
│   │   └── ... (one per table)
│   │
│   ├── seeders/                     # Sample data for testing
│   │   └── 001-demo-data.js
│   │
│   ├── controllers/                 # Business logic
│   │   ├── authController.js        # Login/register
│   │   ├── vehicleController.js     # Vehicle CRUD + profitability
│   │   ├── driverController.js      # Driver CRUD
│   │   ├── clientController.js      # Client CRUD
│   │   ├── bookingController.js     # Booking CRUD
│   │   ├── tripController.js        # Trip creation & completion (uses transactions)
│   │   ├── expenseController.js     # Expense CRUD + file upload
│   │   ├── emiController.js         # EMI tracking
│   │   └── analyticsController.js   # Dashboard & reports (uses raw SQL)
│   │
│   ├── routes/                      # API endpoints
│   │   ├── authRoutes.js
│   │   ├── vehicleRoutes.js
│   │   ├── driverRoutes.js
│   │   ├── clientRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── tripRoutes.js
│   │   ├── expenseRoutes.js
│   │   ├── emiRoutes.js
│   │   └── analyticsRoutes.js
│   │
│   ├── middleware/                  # Custom middleware
│   │   ├── authMiddleware.js        # JWT verification
│   │   ├── uploadMiddleware.js      # File upload (multer)
│   │   └── errorMiddleware.js       # Error handling
│   │
│   ├── utils/                       # Helper functions
│   │   ├── calculations.js          # Business logic calculations
│   │   ├── dateHelpers.js           # Date utilities
│   │   └── validators.js            # Validation functions
│   │
│   ├── uploads/                     # Uploaded receipts
│   ├── server.js                    # Entry point
│   ├── .env                         # Environment variables
│   ├── .sequelizerc                 # Sequelize CLI config ⭐ NEW
│   └── package.json
│
├── client/                          # Frontend (React)
│   ├── public/
│   │   └── index.html
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx       # Top navigation
│   │   │   │   ├── Sidebar.jsx      # Side menu
│   │   │   │   └── Layout.jsx       # Main layout wrapper
│   │   │   │
│   │   │   ├── common/
│   │   │   │   ├── DataTable.jsx    # Reusable table
│   │   │   │   ├── LoadingSpinner.jsx
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   └── MetricCard.jsx   # Dashboard metrics
│   │   │   │
│   │   │   ├── forms/
│   │   │   │   ├── VehicleForm.jsx
│   │   │   │   ├── DriverForm.jsx
│   │   │   │   ├── BookingForm.jsx
│   │   │   │   ├── TripForm.jsx
│   │   │   │   └── ExpenseForm.jsx
│   │   │   │
│   │   │   └── charts/
│   │   │       ├── IncomeExpenseChart.jsx
│   │   │       ├── ExpensePieChart.jsx
│   │   │       └── BreakEvenChart.jsx
│   │   │
│   │   ├── pages/                   # Main pages
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx        # Main dashboard
│   │   │   ├── Vehicles.jsx
│   │   │   ├── Drivers.jsx
│   │   │   ├── Clients.jsx
│   │   │   ├── Bookings.jsx
│   │   │   ├── Trips.jsx
│   │   │   ├── Expenses.jsx
│   │   │   └── EMIPayments.jsx
│   │   │
│   │   ├── context/                 # State management
│   │   │   ├── AuthContext.jsx      # Authentication state
│   │   │   └── FleetContext.jsx     # Fleet data (optional)
│   │   │
│   │   ├── services/                # API calls
│   │   │   ├── api.js               # Axios instance
│   │   │   ├── authService.js
│   │   │   ├── vehicleService.js
│   │   │   ├── driverService.js
│   │   │   ├── bookingService.js
│   │   │   ├── tripService.js
│   │   │   ├── expenseService.js
│   │   │   └── analyticsService.js
│   │   │
│   │   ├── utils/
│   │   │   ├── formatters.js        # Date/currency formatting
│   │   │   └── validators.js        # Form validation
│   │   │
│   │   ├── App.js                   # Main component with routing
│   │   └── index.js                 # React entry point
│   │
│   └── package.json
│
└── README.md
```

---

## Backend Implementation Guide

### Phase 1: Foundation Files

#### 1. Install PostgreSQL

**macOS:**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:** Download from https://www.postgresql.org/download/

#### 2. Create Database

```bash
# Connect to PostgreSQL
psql postgres

# Create database and user
CREATE DATABASE fleet_management;
CREATE USER fleet_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE fleet_management TO fleet_user;

# Exit
\q
```

#### 3. `server/.env`

```env
PORT=5000
NODE_ENV=development

# PostgreSQL Connection
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fleet_management
DB_USER=fleet_user
DB_PASSWORD=your_secure_password

# JWT Configuration
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=7d
```

#### 4. `server/.sequelizerc`

**Purpose**: Configure Sequelize CLI paths

```javascript
const path = require('path');

module.exports = {
  'config': path.resolve('config', 'database.js'),
  'models-path': path.resolve('models'),
  'seeders-path': path.resolve('seeders'),
  'migrations-path': path.resolve('migrations')
};
```

#### 5. `server/config/database.js`

**Purpose**: Connect to PostgreSQL using Sequelize

**What to Implement**:
```javascript
// TODO: Import Sequelize from 'sequelize'
// TODO: Import dotenv and configure

// TODO: Create Sequelize instance with PostgreSQL configuration
// const sequelize = new Sequelize({
//   dialect: 'postgres',
//   host: process.env.DB_HOST,
//   port: process.env.DB_PORT,
//   database: process.env.DB_NAME,
//   username: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   logging: process.env.NODE_ENV === 'development' ? console.log : false,
//   pool: {
//     max: 5,
//     min: 0,
//     acquire: 30000,
//     idle: 10000
//   }
// });

// TODO: Create connectDB function
// const connectDB = async () => {
//   try {
//     await sequelize.authenticate();
//     console.log('✅ PostgreSQL connected successfully');
//     
//     // In development, sync models
//     if (process.env.NODE_ENV === 'development') {
//       await sequelize.sync({ alter: true });
//       console.log('✅ Database synced');
//     }
//   } catch (error) {
//     console.error('❌ PostgreSQL connection failed:', error);
//     process.exit(1);
//   }
// };

// TODO: Export { sequelize, connectDB }
```

#### 6. `server/server.js`

**Purpose**: Main entry point

**What to Implement**:
```javascript
// TODO: Import express, dotenv, cors, helmet, morgan
// TODO: Import { connectDB } from './config/database'
// TODO: Import all route files

// TODO: Load environment variables
// TODO: Create Express app
// TODO: Connect to PostgreSQL database

// TODO: Setup middleware:
//   - express.json() for parsing JSON
//   - express.urlencoded({ extended: true })
//   - cors() for cross-origin requests
//   - helmet() for security headers
//   - morgan('dev') for logging

// TODO: Mount routes:
//   - /api/auth → authRoutes
//   - /api/vehicles → vehicleRoutes
//   - /api/drivers → driverRoutes
//   - /api/clients → clientRoutes
//   - /api/bookings → bookingRoutes
//   - /api/trips → tripRoutes
//   - /api/expenses → expenseRoutes
//   - /api/emi → emiRoutes
//   - /api/analytics → analyticsRoutes

// TODO: Add error handling middleware last

// TODO: Start server on PORT
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
```

---

### Phase 2: Sequelize Models

#### Understanding Sequelize Models

A Sequelize model represents a table in PostgreSQL:

```javascript
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ModelName = sequelize.define('ModelName', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  columnName: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'table_name',
  timestamps: true  // Adds createdAt, updatedAt
});

module.exports = ModelName;
```

#### Sequelize Data Types Reference

| Sequelize Type | PostgreSQL Type | Use For |
|----------------|-----------------|---------|
| `DataTypes.INTEGER` | INTEGER | IDs, whole numbers |
| `DataTypes.STRING` | VARCHAR(255) | Names, emails |
| `DataTypes.STRING(50)` | VARCHAR(50) | Custom length |
| `DataTypes.TEXT` | TEXT | Long text |
| `DataTypes.DECIMAL(10,2)` | NUMERIC(10,2) | Money, precise decimals |
| `DataTypes.BOOLEAN` | BOOLEAN | True/false |
| `DataTypes.DATE` | TIMESTAMP | Date + time |
| `DataTypes.DATEONLY` | DATE | Date only |
| `DataTypes.ENUM('a','b')` | ENUM | Fixed choices |

---

#### 1. `server/models/User.js`

**Purpose**: Authentication model

**What to Implement**:
```javascript
// TODO: Import DataTypes from 'sequelize'
// TODO: Import { sequelize } from '../config/database'
// TODO: Import bcrypt and jwt

// TODO: Define User model with sequelize.define('User', { ... })
//   Fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - username: STRING, allowNull: false, unique: true
//     Use set() to lowercase: this.setDataValue('username', value.toLowerCase())
//   - email: STRING, allowNull: false, unique: true, validate: { isEmail: true }
//     Use set() to lowercase
//   - password: STRING, allowNull: false, validate: { len: [6, 100] }
//   - role: ENUM('admin', 'user'), defaultValue: 'user'
//
//   Options:
//   - tableName: 'users'
//   - timestamps: true
//   - defaultScope: { attributes: { exclude: ['password'] } }
//   - scopes: { withPassword: { attributes: {} } }

// TODO: Add beforeCreate hook
// User.beforeCreate(async (user) => {
//   if (user.password) {
//     user.password = await bcrypt.hash(user.password, 10);
//   }
// });

// TODO: Add beforeUpdate hook
// User.beforeUpdate(async (user) => {
//   if (user.changed('password')) {
//     user.password = await bcrypt.hash(user.password, 10);
//   }
// });

// TODO: Add instance method: comparePassword
// User.prototype.comparePassword = async function(candidatePassword) {
//   return await bcrypt.compare(candidatePassword, this.password);
// };

// TODO: Add instance method: generateJWT
// User.prototype.generateJWT = function() {
//   return jwt.sign(
//     { id: this.id, role: this.role },
//     process.env.JWT_SECRET,
//     { expiresIn: process.env.JWT_EXPIRE }
//   );
// };

// TODO: Export User model
```

#### 2. `server/models/Vehicle.js`

**Purpose**: Vehicle inventory with embedded EMI fields

**What to Implement**:
```javascript
// TODO: Import DataTypes, sequelize

// TODO: Define Vehicle model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - registrationNumber: STRING(20), allowNull: false, unique: true
//     Use set() to uppercase
//   - model: STRING, allowNull: false
//   - year: INTEGER, allowNull: false, validate: { min: 1990, max: current year + 1 }
//   - seatingCapacity: INTEGER, defaultValue: 7, validate: { min: 1, max: 50 }
//   - purchaseDate: DATEONLY, allowNull: false
//   - purchasePrice: DECIMAL(12, 2), allowNull: false, validate: { min: 0 }
//   - currentOdometer: DECIMAL(10, 2), defaultValue: 0, validate: { min: 0 }
//   - status: ENUM('available', 'rented', 'maintenance'), defaultValue: 'available'
//   
//   EMI Fields (embedded in same table):
//   - hasEmi: BOOLEAN, defaultValue: false
//   - emiLoanAmount: DECIMAL(12, 2), allowNull: true
//   - emiInterestRate: DECIMAL(5, 2), allowNull: true
//   - emiTenureMonths: INTEGER, allowNull: true
//   - emiMonthlyInstallment: DECIMAL(10, 2), allowNull: true
//   - emiStartDate: DATEONLY, allowNull: true
//   - emiPaidInstallments: INTEGER, defaultValue: 0
//
//   Options:
//   - tableName: 'vehicles'
//   - timestamps: true
//   - indexes: [{ fields: ['status'] }]

// TODO: Add beforeValidate hook
// Vehicle.addHook('beforeValidate', (vehicle) => {
//   if (vehicle.hasEmi) {
//     if (!vehicle.emiLoanAmount || !vehicle.emiInterestRate || 
//         !vehicle.emiTenureMonths || !vehicle.emiStartDate) {
//       throw new Error('All EMI fields required when hasEmi is true');
//     }
//   }
// });

// TODO: Export Vehicle model
```

#### 3. `server/models/Driver.js`

**What to Implement**:
```javascript
// TODO: Import DataTypes, sequelize

// TODO: Define Driver model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - name: STRING, allowNull: false
//   - phone: STRING(15), allowNull: false
//   - licenseNumber: STRING(20), allowNull: false, unique: true
//     Use set() to uppercase
//   - licenseExpiry: DATEONLY
//   - address: TEXT
//   - standardRate: DECIMAL(10, 2), allowNull: false
//   - overtimeRate: DECIMAL(10, 2), allowNull: false
//   - status: ENUM('available', 'on-trip', 'off-duty'), defaultValue: 'available'
//
//   Options:
//   - tableName: 'drivers'
//   - timestamps: true

// TODO: Add beforeValidate hook
// Driver.addHook('beforeValidate', (driver) => {
//   if (driver.overtimeRate < driver.standardRate) {
//     throw new Error('Overtime rate must be >= standard rate');
//   }
// });

// TODO: Export Driver model
```

#### 4. `server/models/Client.js`

**What to Implement**:
```javascript
// TODO: Define Client model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - name: STRING, allowNull: false
//   - phone: STRING(15), allowNull: false
//   - email: STRING, unique: true, validate: { isEmail: true }
//     Use set() to lowercase
//   - address: TEXT
//   - gstNumber: STRING(15), validate: { len: [15, 15] }
//     Use set() to uppercase
//
//   Options:
//   - tableName: 'clients'
//   - timestamps: true

// TODO: Export Client model
```

#### 5. `server/models/Booking.js`

**What to Implement**:
```javascript
// TODO: Define Booking model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - bookingNumber: STRING(20), unique: true, allowNull: false
//   - vehicleId: INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' }
//   - clientId: INTEGER, allowNull: false, references: { model: 'clients', key: 'id' }
//   - rentalType: ENUM('monthly', 'daily', 'per-km'), allowNull: false
//   - rate: DECIMAL(10, 2), allowNull: false
//   - startDate: DATEONLY, allowNull: false
//   - endDate: DATEONLY, allowNull: true
//   - status: ENUM('active', 'completed', 'cancelled'), defaultValue: 'active'
//   - advancePayment: DECIMAL(10, 2), defaultValue: 0
//   - notes: TEXT
//
//   Options:
//   - tableName: 'bookings'
//   - timestamps: true

// TODO: Add beforeCreate hook to auto-generate bookingNumber
// Booking.beforeCreate((booking) => {
//   if (!booking.bookingNumber) {
//     booking.bookingNumber = 'BK' + Date.now();
//   }
// });

// TODO: Add beforeValidate hook
// Booking.addHook('beforeValidate', (booking) => {
//   if (booking.endDate && booking.endDate <= booking.startDate) {
//     throw new Error('End date must be after start date');
//   }
// });

// TODO: Export Booking model
```

#### 6. `server/models/Trip.js` ⭐ **MOST IMPORTANT**

**Purpose**: Trip records with calculated fields

**What to Implement**:
```javascript
// TODO: Define Trip model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - tripNumber: STRING(20), unique: true, allowNull: false
//   - bookingId: INTEGER, allowNull: false, references: { model: 'bookings', key: 'id' }
//   - driverId: INTEGER, allowNull: true, references: { model: 'drivers', key: 'id' }
//   - startDateTime: DATE, allowNull: false
//   - endDateTime: DATE
//   - startOdometer: DECIMAL(10, 2), allowNull: false
//   - endOdometer: DECIMAL(10, 2)
//   - distanceKm: DECIMAL(10, 2) (calculated field)
//   - durationHours: DECIMAL(10, 2) (calculated field)
//   - earnings: DECIMAL(10, 2) (calculated field)
//   - driverCost: DECIMAL(10, 2) (calculated field)
//   - overtimeHours: DECIMAL(10, 2), defaultValue: 0
//   - status: ENUM('ongoing', 'completed'), defaultValue: 'ongoing'
//   - notes: TEXT
//
//   Options:
//   - tableName: 'trips'
//   - timestamps: true
//   - indexes: [
//       { fields: ['bookingId'] },
//       { fields: ['driverId'] },
//       { fields: ['status'] }
//     ]

// TODO: Add beforeCreate hook for tripNumber
// Trip.beforeCreate((trip) => {
//   if (!trip.tripNumber) trip.tripNumber = 'TR' + Date.now();
// });

// TODO: Add beforeValidate hook
// Trip.addHook('beforeValidate', (trip) => {
//   if (trip.endOdometer && trip.endOdometer <= trip.startOdometer) {
//     throw new Error('End odometer must be > start odometer');
//   }
//   if (trip.endDateTime && trip.endDateTime <= trip.startDateTime) {
//     throw new Error('End time must be after start time');
//   }
// });

// TODO: Export Trip model
```

#### 7. `server/models/Expense.js`

**What to Implement**:
```javascript
// TODO: Define Expense model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - vehicleId: INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' }
//   - category: ENUM('fuel', 'servicing', 'repair', 'insurance', 'driver-payment', 'other'), allowNull: false
//   - amount: DECIMAL(10, 2), allowNull: false, validate: { min: 0 }
//   - date: DATEONLY, allowNull: false
//   - description: TEXT, allowNull: false
//   - invoiceNumber: STRING(50)
//   - receiptUrl: STRING
//   - vendor: STRING
//
//   Options:
//   - tableName: 'expenses'
//   - timestamps: true
//   - indexes: [{ fields: ['vehicleId', 'date'] }]

// TODO: Export Expense model
```

#### 8. `server/models/EMIPayment.js`

**What to Implement**:
```javascript
// TODO: Define EMIPayment model with fields:
//   - id: INTEGER, primaryKey, autoIncrement
//   - vehicleId: INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' }
//   - installmentNumber: INTEGER, allowNull: false
//   - amount: DECIMAL(10, 2), allowNull: false
//   - dueDate: DATEONLY, allowNull: false
//   - paidDate: DATEONLY
//   - status: ENUM('pending', 'paid', 'overdue'), defaultValue: 'pending'
//   - transactionId: STRING(100)
//
//   Options:
//   - tableName: 'emi_payments'
//   - timestamps: true
//   - indexes: [
//       { fields: ['vehicleId', 'installmentNumber'], unique: true },
//       { fields: ['dueDate'] }
//     ]

// TODO: Add beforeUpdate hook
// EMIPayment.beforeUpdate((payment) => {
//   if (payment.changed('paidDate') && payment.paidDate) {
//     payment.status = 'paid';
//   }
// });

// TODO: Export EMIPayment model
```

#### 9. `server/models/index.js` ⭐ **CRITICAL - MODEL ASSOCIATIONS**

**Purpose**: Define all relationships between models

**What to Implement**:
```javascript
// TODO: Import all models
// const User = require('./User');
// const Vehicle = require('./Vehicle');
// const Driver = require('./Driver');
// const Client = require('./Client');
// const Booking = require('./Booking');
// const Trip = require('./Trip');
// const Expense = require('./Expense');
// const EMIPayment = require('./EMIPayment');

// TODO: Define associations (relationships)

// Vehicle has many Bookings
// Vehicle.hasMany(Booking, { foreignKey: 'vehicleId', as: 'bookings', onDelete: 'RESTRICT' });

// Vehicle has many Expenses
// Vehicle.hasMany(Expense, { foreignKey: 'vehicleId', as: 'expenses', onDelete: 'CASCADE' });

// Vehicle has many EMI Payments
// Vehicle.hasMany(EMIPayment, { foreignKey: 'vehicleId', as: 'emiPayments', onDelete: 'CASCADE' });

// Driver has many Trips
// Driver.hasMany(Trip, { foreignKey: 'driverId', as: 'trips' });

// Client has many Bookings
// Client.hasMany(Booking, { foreignKey: 'clientId', as: 'bookings' });

// Booking belongs to Vehicle
// Booking.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// Booking belongs to Client
// Booking.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Booking has many Trips
// Booking.hasMany(Trip, { foreignKey: 'bookingId', as: 'trips' });

// Trip belongs to Booking
// Trip.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

// Trip belongs to Driver
// Trip.belongsTo(Driver, { foreignKey: 'driverId', as: 'driver' });

// Expense belongs to Vehicle
// Expense.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// EMIPayment belongs to Vehicle
// EMIPayment.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

// TODO: Export all models
// module.exports = { User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment };
```

---

### Phase 3: Utility Functions (Business Logic)

These remain the same as before - the calculations are database-independent!

#### 1. `server/utils/calculations.js` ⭐ **CRITICAL BUSINESS LOGIC**

**What to Implement**:
```javascript
// TODO: Import date helpers

/**
 * Calculate trip earnings based on rental type
 */
const calculateTripEarnings = (booking, trip) => {
  // TODO: Implement based on booking.rentalType
  // 
  // If rentalType === 'monthly':
  //   Calculate days between start and end
  //   earnings = (days / 30) × booking.rate
  // 
  // If rentalType === 'daily':
  //   Calculate days between start and end
  //   earnings = days × booking.rate
  // 
  // If rentalType === 'per-km':
  //   earnings = trip.distanceKm × booking.rate
  // 
  // Return calculated earnings
};

/**
 * Calculate driver cost with overtime
 */
const calculateDriverCost = (trip, driver) => {
  // TODO: Implement overtime calculation
  // 
  // 1. Calculate total duration in hours
  // 2. Initialize overtimeHours = 0
  // 3. Check overtime conditions:
  //    - If duration > 12 hours: overtime += (duration - 12)
  //    - If trip ends after 10 PM (22:00): add additional overtime
  // 4. Calculate standardHours = duration - overtimeHours
  // 5. driverCost = (standardHours × standardRate) + (overtimeHours × overtimeRate)
  // 
  // Return { driverCost, overtimeHours }
};

/**
 * Calculate EMI monthly installment
 */
const calculateEMI = (loanAmount, interestRate, tenureMonths) => {
  // TODO: Implement EMI formula
  // 
  // Formula: EMI = [P × R × (1+R)^N] / [(1+R)^N-1]
  // Where:
  //   P = Principal (loan amount)
  //   R = Monthly interest rate = annual rate / 12 / 100
  //   N = Number of months (tenure)
  // 
  // Return calculated monthly installment
};

// TODO: Export all functions
module.exports = { calculateTripEarnings, calculateDriverCost, calculateEMI };
```

#### 2. `server/utils/dateHelpers.js`

**What to Implement**:
```javascript
/**
 * Calculate days between two dates
 */
const getDaysBetween = (startDate, endDate) => {
  const diff = new Date(endDate) - new Date(startDate);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/**
 * Calculate hours between two dates
 */
const getHoursBetween = (startDate, endDate) => {
  const diff = new Date(endDate) - new Date(startDate);
  return diff / (1000 * 60 * 60);
};

/**
 * Check if time is after specified hour
 */
const isAfterHour = (date, hour) => {
  return new Date(date).getHours() >= hour;
};

/**
 * Add months to a date
 */
const addMonths = (date, months) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

module.exports = { getDaysBetween, getHoursBetween, isAfterHour, addMonths };
```

#### 3. `server/utils/validators.js`

**What to Implement**:
```javascript
const isValidRegistrationNumber = (regNumber) => {
  const pattern = /^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/;
  return pattern.test(regNumber);
};

const isValidLicenseNumber = (license) => {
  return license && license.length >= 10;
};

const isValidGST = (gstNumber) => {
  return gstNumber && gstNumber.length === 15;
};

const isValidPhone = (phone) => {
  const pattern = /^[6-9]\d{9}$/;
  return pattern.test(phone.replace(/[^0-9]/g, ''));
};

module.exports = { isValidRegistrationNumber, isValidLicenseNumber, isValidGST, isValidPhone };
```

---

### Phase 4: Middleware (Unchanged)

Middleware files remain the same - they're database-independent!

#### 1. `server/middleware/authMiddleware.js`
#### 2. `server/middleware/uploadMiddleware.js`
#### 3. `server/middleware/errorMiddleware.js`

(Implement as in original guide - these don't change)

---

### Phase 5: Controllers with PostgreSQL Transactions

Here's where PostgreSQL shines!

#### 1. `server/controllers/authController.js`

**What to Implement**:
```javascript
// TODO: Import { User } from '../models'

// TODO: Function: register(req, res, next)
// exports.register = async (req, res, next) => {
//   try {
//     const { username, email, password } = req.body;
//     
//     // Check if user exists
//     const existingUser = await User.findOne({ where: { email } });
//     if (existingUser) {
//       return res.status(400).json({ success: false, message: 'User already exists' });
//     }
//     
//     // Create user (password hashed by beforeCreate hook)
//     const user = await User.create({ username, email, password });
//     
//     // Generate JWT
//     const token = user.generateJWT();
//     
//     res.status(201).json({ success: true, token, user });
//   } catch (error) {
//     next(error);
//   }
// };

// TODO: Function: login(req, res, next)
// exports.login = async (req, res, next) => {
//   try {
//     const { email, password } = req.body;
//     
//     // Find user with password
//     const user = await User.scope('withPassword').findOne({ where: { email } });
//     if (!user) {
//       return res.status(401).json({ success: false, message: 'Invalid credentials' });
//     }
//     
//     // Compare password
//     const isMatch = await user.comparePassword(password);
//     if (!isMatch) {
//       return res.status(401).json({ success: false, message: 'Invalid credentials' });
//     }
//     
//     // Generate JWT
//     const token = user.generateJWT();
//     
//     res.status(200).json({ success: true, token, user });
//   } catch (error) {
//     next(error);
//   }
// };
```

#### 2. `server/controllers/vehicleController.js` with Transactions

**What to Implement**:
```javascript
// TODO: Import { Vehicle, EMIPayment, sequelize } from '../models'
// TODO: Import { calculateEMI } from '../utils/calculations'

// TODO: getAllVehicles - Use Vehicle.findAll()
// TODO: getVehicleById - Use Vehicle.findByPk() with include
// TODO: updateVehicle - Use vehicle.update()
// TODO: deleteVehicle - Check for active bookings, then vehicle.destroy()

// TODO: createVehicle with Transaction ⭐
// exports.createVehicle = async (req, res, next) => {
//   try {
//     const vehicleData = req.body;
//     
//     const result = await sequelize.transaction(async (t) => {
//       // Calculate EMI if applicable
//       if (vehicleData.hasEmi) {
//         vehicleData.emiMonthlyInstallment = calculateEMI(
//           vehicleData.emiLoanAmount,
//           vehicleData.emiInterestRate,
//           vehicleData.emiTenureMonths
//         );
//       }
//       
//       // Create vehicle
//       const vehicle = await Vehicle.create(vehicleData, { transaction: t });
//       
//       // Create EMI payment schedule
//       if (vehicle.hasEmi) {
//         const emiPayments = [];
//         for (let i = 1; i <= vehicle.emiTenureMonths; i++) {
//           const dueDate = new Date(vehicle.emiStartDate);
//           dueDate.setMonth(dueDate.getMonth() + i - 1);
//           
//           emiPayments.push({
//             vehicleId: vehicle.id,
//             installmentNumber: i,
//             amount: vehicle.emiMonthlyInstallment,
//             dueDate: dueDate.toISOString().split('T')[0]
//           });
//         }
//         await EMIPayment.bulkCreate(emiPayments, { transaction: t });
//       }
//       
//       return vehicle;
//     });
//     
//     res.status(201).json({ success: true, data: result });
//   } catch (error) {
//     next(error);
//   }
// };

// TODO: getVehicleProfitability with Raw SQL
// Use sequelize.query() with QueryTypes.SELECT
```

#### 3. `server/controllers/tripController.js` ⭐ **MOST COMPLEX - WITH TRANSACTIONS**

**What to Implement**:
```javascript
// TODO: Import { Trip, Booking, Driver, Vehicle, Expense, sequelize } from '../models'
// TODO: Import { calculateTripEarnings, calculateDriverCost } from '../utils/calculations'

// TODO: getAllTrips - Use Trip.findAll() with include

// TODO: createTrip with Transaction ⭐
// exports.createTrip = async (req, res, next) => {
//   try {
//     const { bookingId, driverId, startDateTime, startOdometer } = req.body;
//     
//     const result = await sequelize.transaction(async (t) => {
//       // Validate booking
//       const booking = await Booking.findByPk(bookingId, { transaction: t });
//       if (!booking || booking.status !== 'active') {
//         throw new Error('Invalid booking');
//       }
//       
//       // Validate driver
//       const driver = await Driver.findByPk(driverId, { transaction: t });
//       if (!driver || driver.status !== 'available') {
//         throw new Error('Driver unavailable');
//       }
//       
//       // Create trip
//       const trip = await Trip.create({
//         bookingId, driverId, startDateTime, startOdometer, status: 'ongoing'
//       }, { transaction: t });
//       
//       // Update driver and vehicle
//       await driver.update({ status: 'on-trip' }, { transaction: t });
//       await Vehicle.update({ status: 'rented' }, { 
//         where: { id: booking.vehicleId }, 
//         transaction: t 
//       });
//       
//       return trip;
//     });
//     
//     res.status(201).json({ success: true, data: result });
//   } catch (error) {
//     next(error);
//   }
// };

// TODO: completeTrip with Complex Transaction ⭐⭐⭐
// exports.completeTrip = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     const { endDateTime, endOdometer } = req.body;
//     
//     const result = await sequelize.transaction(async (t) => {
//       // Get trip with associations
//       const trip = await Trip.findByPk(id, {
//         include: ['booking', 'driver'],
//         transaction: t
//       });
//       
//       // Calculate values
//       const distanceKm = endOdometer - trip.startOdometer;
//       const earnings = calculateTripEarnings(trip.booking, { distanceKm, ... });
//       const { driverCost, overtimeHours } = calculateDriverCost(trip, trip.driver);
//       
//       // Update trip
//       await trip.update({
//         endDateTime, endOdometer, distanceKm, earnings,
//         driverCost, overtimeHours, status: 'completed'
//       }, { transaction: t });
//       
//       // Update vehicle and driver
//       await Vehicle.update(
//         { currentOdometer: endOdometer, status: 'available' },
//         { where: { id: trip.booking.vehicleId }, transaction: t }
//       );
//       await trip.driver.update({ status: 'available' }, { transaction: t });
//       
//       // Create driver payment expense
//       await Expense.create({
//         vehicleId: trip.booking.vehicleId,
//         category: 'driver-payment',
//         amount: driverCost,
//         date: endDateTime,
//         description: `Driver payment for ${trip.tripNumber}`
//       }, { transaction: t });
//       
//       return trip;
//     });
//     
//     res.json({ success: true, data: result });
//   } catch (error) {
//     next(error);
//   }
// };
```

#### 4. `server/controllers/analyticsController.js` with Raw SQL

**What to Implement**:
```javascript
// TODO: Import { sequelize } from '../models'
// TODO: Import { QueryTypes } from 'sequelize'

// TODO: getDashboardSummary with Raw SQL
// exports.getDashboardSummary = async (req, res, next) => {
//   try {
//     const [summary] = await sequelize.query(`
//       SELECT 
//         (SELECT COALESCE(SUM(earnings), 0) FROM trips WHERE status = 'completed') as "totalIncome",
//         (SELECT COALESCE(SUM(amount), 0) FROM expenses) as "totalExpenses",
//         (SELECT COALESCE(SUM(amount), 0) FROM emi_payments WHERE status = 'pending') as "outstandingEMI"
//     `, { type: QueryTypes.SELECT });
//     
//     summary.netProfit = summary.totalIncome - summary.totalExpenses;
//     res.json({ success: true, data: summary });
//   } catch (error) {
//     next(error);
//   }
// };

// TODO: getBreakEvenAnalysis with Complex SQL
// Use JOINs, aggregations, COALESCE
```

**Other Controllers**: Implement similar patterns for Driver, Client, Booking, Expense, EMI controllers.

---

### Phase 6: Routes (Unchanged)

Routes remain the same structure - just import from updated controllers!

Example:
```javascript
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getAllVehicles, createVehicle, ... } = require('../controllers/vehicleController');

router.get('/', protect, getAllVehicles);
router.post('/', protect, createVehicle);
// ... etc
```

---

## Frontend Implementation Guide

**GREAT NEWS**: The entire frontend remains exactly the same! React doesn't care if you use PostgreSQL or any other database - it just makes HTTP requests to your API.

Use the same components, pages, services, and structure as outlined in the original guide. No changes needed!

---

## Learning Path (50-Day Plan)

### Week 1: PostgreSQL Basics (Days 1-7)
- **Days 1-2**: Install PostgreSQL, learn basic SQL queries
- **Days 3-4**: Learn Sequelize basics, create first model
- **Days 5-7**: Create all Sequelize models, test connections

### Week 2: Authentication & Associations (Days 8-14)
- **Days 8-10**: Build authentication with PostgreSQL
- **Days 11-13**: Define model associations in models/index.js
- **Day 14**: Create utility functions and middleware

### Week 3: CRUD Operations (Days 15-21)
- **Days 15-17**: Vehicle controller (with EMI transaction)
- **Days 18-20**: Driver, Client, Booking controllers
- **Day 21**: Test all endpoints with Postman

### Week 4: Transactions & Complex Logic (Days 22-28)
- **Days 22-24**: Trip controller with transactions ⭐
- **Days 25-27**: Complete trip logic with calculations
- **Day 28**: Test all transaction scenarios

### Week 5: Analytics & SQL (Days 29-35)
- **Days 29-31**: Learn advanced SQL (JOINs, aggregations)
- **Days 32-35**: Analytics controller with raw SQL

### Week 6-8: Frontend (Days 36-56)
- Same as original plan - frontend unchanged!

### Week 9: Testing & Deployment (Days 57-63)
- Final integration testing
- Deployment to Heroku with PostgreSQL

---

## Testing Strategy

### PostgreSQL-Specific Testing

```bash
# Test database connection
psql -U fleet_user -d fleet_management

# In psql:
\dt                          # List all tables
SELECT * FROM users;         # Query users
\d vehicles;                 # Describe vehicles table

# Test transactions
# After completing a trip, verify:
SELECT * FROM trips WHERE id = 1;              # Trip completed
SELECT status FROM drivers WHERE id = 1;       # Driver available
SELECT current_odometer FROM vehicles WHERE id = 1;  # Odometer updated
SELECT * FROM expenses WHERE description LIKE '%trip%';  # Expense created
```

### Backend API Testing

Same as original guide - use Postman to test all endpoints!

---

## Deployment Guide

### Heroku with PostgreSQL

```bash
# Create Heroku app
heroku create fleet-management-api

# Add PostgreSQL addon (automatically sets DATABASE_URL)
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Run migrations
heroku run npx sequelize-cli db:migrate

# View logs
heroku logs --tail
```

### DigitalOcean with Managed PostgreSQL

```bash
# 1. Create Managed PostgreSQL Database
# 2. Get connection string
# 3. Update .env with production credentials
# 4. Deploy backend to droplet
# 5. Run migrations:
NODE_ENV=production npx sequelize-cli db:migrate
```

---

## Quick Reference

### Package Installation Commands

**Backend with PostgreSQL**:
```bash
cd server
npm init -y
npm install express sequelize pg pg-hstore
npm install dotenv cors bcryptjs jsonwebtoken multer helmet morgan
npm install --save-dev nodemon sequelize-cli

# Initialize Sequelize
npx sequelize-cli init
```

**Frontend** (unchanged):
```bash
npx create-react-app client
cd client
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install axios react-router-dom chart.js react-chartjs-2 date-fns
```

### Environment Setup

```bash
# Install and start PostgreSQL
brew install postgresql@14        # macOS
brew services start postgresql@14

# OR
sudo apt install postgresql       # Linux
sudo systemctl start postgresql

# Create database
createdb fleet_management

# Run backend
cd server
npm run dev  # (add script: "dev": "nodemon server.js")

# Run frontend
cd client
npm start
```

### Common Sequelize CLI Commands

```bash
# Create migration
npx sequelize-cli migration:generate --name create-vehicles

# Run migrations
npx sequelize-cli db:migrate

# Undo last migration
npx sequelize-cli db:migrate:undo

# Create seeder
npx sequelize-cli seed:generate --name demo-data

# Run seeders
npx sequelize-cli db:seed:all
```

---

## PostgreSQL Best Practices for This Project

1. **Always use transactions for multi-step operations**
2. **Use migrations for schema changes** (version control for database)
3. **Add indexes on frequently queried columns**
4. **Use raw SQL for complex analytics** (better performance)
5. **Leverage foreign key constraints** (data integrity)

---

## Next Steps

1. **Install PostgreSQL** on your machine
2. **Create database** and test connection
3. **Start with Phase 1**: Foundation files
4. **Build incrementally**: Complete one file before moving to next
5. **Test frequently**: Don't wait until everything is done
6. **Ask for help**: When you get stuck on specific implementations

### When You Need Help

Come back and ask:
- "How do I implement the trip completion transaction?"
- "My Sequelize associations aren't working, here's my code..."
- "How should I structure the break-even analysis SQL query?"
- "Help me debug this PostgreSQL connection error..."

**I'm here to guide you through every PostgreSQL-specific challenge!** 🚀

---

**Good luck with your learning journey! Remember: PostgreSQL skills are highly valued in the industry. You're building production-grade expertise! 💪**
