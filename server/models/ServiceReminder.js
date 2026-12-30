const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ServiceReminder = sequelize.define('ServiceReminder', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vehicleId:    { type: DataTypes.INTEGER, allowNull: false, references: { model: 'vehicles', key: 'id' }, onDelete: 'CASCADE' },
  title:        { type: DataTypes.STRING(120), allowNull: false },
  dueDate:      { type: DataTypes.DATEONLY },
  dueOdometer:  { type: DataTypes.DECIMAL(10, 2) },
  notes:        { type: DataTypes.TEXT },
  isCompleted:  { type: DataTypes.BOOLEAN, defaultValue: false },
  completedAt:  { type: DataTypes.DATEONLY },
}, {
  tableName: 'service_reminders',
  timestamps: true,
  indexes: [{ fields: ['vehicleId'] }, { fields: ['isCompleted'] }],
});

ServiceReminder.addHook('beforeValidate', (reminder) => {
  const hasDate = !!reminder.dueDate;
  const hasOdometer = reminder.dueOdometer !== null && reminder.dueOdometer !== undefined && reminder.dueOdometer !== '';
  if (!hasDate && !hasOdometer) {
    const err = new Error('Set a due date and/or a due odometer reading for the service reminder');
    err.statusCode = 400;
    throw err;
  }
});

module.exports = ServiceReminder;
