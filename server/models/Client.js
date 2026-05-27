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
