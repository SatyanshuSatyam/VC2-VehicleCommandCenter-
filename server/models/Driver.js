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
  if (parseFloat(d.overtimeRate) < parseFloat(d.standardRate)) {
    const err = new Error('Overtime rate must be >= standard rate');
    err.statusCode = 400;
    throw err;
  }
});

module.exports = Driver;
