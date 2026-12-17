const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ClientPayment = sequelize.define('ClientPayment', {
  id:              { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  clientId:        { type: DataTypes.INTEGER, allowNull: false, references: { model: 'clients', key: 'id' }, onDelete: 'CASCADE' },
  bookingId:       { type: DataTypes.INTEGER, allowNull: true, references: { model: 'bookings', key: 'id' }, onDelete: 'SET NULL' },
  invoiceNumber:   { type: DataTypes.STRING(50) },
  amountBilled:    { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 } },
  amountReceived:  { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, validate: { min: 0 } },
  date:            { type: DataTypes.DATEONLY, allowNull: false },
  notes:           { type: DataTypes.TEXT },
  amountPending: {
    type: DataTypes.VIRTUAL,
    get() {
      const billed = parseFloat(this.getDataValue('amountBilled')) || 0;
      const received = parseFloat(this.getDataValue('amountReceived')) || 0;
      return +(billed - received).toFixed(2);
    },
  },
}, {
  tableName: 'client_payments',
  timestamps: true,
  indexes: [{ fields: ['clientId'] }, { fields: ['date'] }, { fields: ['bookingId'] }],
});

module.exports = ClientPayment;
