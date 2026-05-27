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
