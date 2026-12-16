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

// Must be generated before validation, otherwise allowNull rejects the row first.
Trip.addHook('beforeValidate', (t) => {
  if (!t.tripNumber) t.tripNumber = 'TR' + Date.now() + Math.floor(Math.random() * 1000);
  if (t.endOdometer && parseFloat(t.endOdometer) <= parseFloat(t.startOdometer)) {
    const err = new Error('End odometer must be greater than start odometer');
    err.statusCode = 400;
    throw err;
  }
});

module.exports = Trip;
