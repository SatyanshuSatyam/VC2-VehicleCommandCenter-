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

// Must be generated before validation, otherwise allowNull rejects the row first.
Booking.beforeValidate((b) => {
  if (!b.bookingNumber) b.bookingNumber = 'BK' + Date.now() + Math.floor(Math.random() * 1000);
});

module.exports = Booking;
