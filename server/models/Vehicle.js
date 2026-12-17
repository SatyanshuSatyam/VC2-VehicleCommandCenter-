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
  // Document expiry dates
  insuranceExpiry:        { type: DataTypes.DATEONLY },
  pucExpiry:              { type: DataTypes.DATEONLY },
  fitnessExpiry:          { type: DataTypes.DATEONLY },
  permitExpiry:           { type: DataTypes.DATEONLY },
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
    const err = new Error('All EMI fields are required when hasEmi is true');
    err.statusCode = 400;
    throw err;
  }
});

module.exports = Vehicle;
