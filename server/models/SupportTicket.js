const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SupportTicket = sequelize.define('SupportTicket', {
  id:              { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ticketNumber:    { type: DataTypes.STRING(24), allowNull: false, unique: true },
  userId:          { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
  subject:         { type: DataTypes.STRING(160), allowNull: false },
  message:         { type: DataTypes.TEXT, allowNull: false },
  category:        {
    type: DataTypes.ENUM(
      'login', 'navigation', 'vehicles', 'drivers', 'clients', 'bookings',
      'trips', 'expenses', 'emi', 'analytics', 'technical', 'other'
    ),
    defaultValue: 'other',
  },
  pagePath:        { type: DataTypes.STRING(120) },
  priority:        { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
  status:          { type: DataTypes.ENUM('open', 'in-progress', 'resolved', 'closed'), defaultValue: 'open' },
  resolutionNotes: { type: DataTypes.TEXT },
}, {
  tableName: 'support_tickets',
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['status'] },
    { fields: ['createdAt'] },
  ],
});

SupportTicket.beforeValidate((ticket) => {
  if (!ticket.ticketNumber) {
    ticket.ticketNumber = 'SUP' + Date.now() + Math.floor(Math.random() * 1000);
  }
});

module.exports = SupportTicket;
