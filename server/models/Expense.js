const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');

// Per-car expense rows — mirrors Excel: FUEL AMOUNT, LITRES, CAR EXPENSE cols
const Expense = sequelize.define('Expense', {
  id:               { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vehicleId:        { type: DataTypes.INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' } },
  tripId:           { type: DataTypes.INTEGER, allowNull: true,  references: { model: 'trips',    key: 'id' } },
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
  indexes: [{ fields: ['vehicleId','date'] }, { fields: ['category'] }, { fields: ['tripId'] }],
});

module.exports = Expense;
