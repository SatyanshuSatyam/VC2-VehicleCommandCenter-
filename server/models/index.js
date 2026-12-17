const User       = require('./User');
const Vehicle    = require('./Vehicle');
const Driver     = require('./Driver');
const Client     = require('./Client');
const Booking    = require('./Booking');
const Trip       = require('./Trip');
const Expense    = require('./Expense');
const EMIPayment = require('./EMIPayment');
const SupportTicket = require('./SupportTicket');
const DamageLog = require('./DamageLog');
const ClientPayment = require('./ClientPayment');
const ServiceReminder = require('./ServiceReminder');
const { sequelize } = require('../config/database');

// ─── Associations ─────────────────────────────────
Vehicle.hasMany(Booking,    { foreignKey: 'vehicleId', as: 'bookings',    onDelete: 'RESTRICT' });
Vehicle.hasMany(Expense,    { foreignKey: 'vehicleId', as: 'expenses',    onDelete: 'CASCADE'  });
Vehicle.hasMany(EMIPayment, { foreignKey: 'vehicleId', as: 'emiPayments', onDelete: 'CASCADE'  });

Driver.hasMany(Trip, { foreignKey: 'driverId', as: 'trips', onDelete: 'SET NULL' });

Client.hasMany(Booking, { foreignKey: 'clientId', as: 'bookings', onDelete: 'RESTRICT' });

Booking.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });
Booking.belongsTo(Client,  { foreignKey: 'clientId',  as: 'client'  });
Booking.hasMany(Trip,      { foreignKey: 'bookingId', as: 'trips', onDelete: 'CASCADE' });

Trip.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });
Trip.belongsTo(Driver,  { foreignKey: 'driverId',  as: 'driver'  });
Trip.hasMany(Expense,   { foreignKey: 'tripId',    as: 'expenses', onDelete: 'SET NULL' });

Expense.belongsTo(Vehicle,    { foreignKey: 'vehicleId', as: 'vehicle' });
Expense.belongsTo(Trip,       { foreignKey: 'tripId',    as: 'trip'    });
EMIPayment.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

User.hasMany(SupportTicket, { foreignKey: 'userId', as: 'supportTickets', onDelete: 'SET NULL' });
SupportTicket.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Damage log (before/after trip photos)
Trip.hasMany(DamageLog, { foreignKey: 'tripId', as: 'damageLogs', onDelete: 'CASCADE' });
DamageLog.belongsTo(Trip, { foreignKey: 'tripId', as: 'trip' });

// Client payment tracker
Client.hasMany(ClientPayment, { foreignKey: 'clientId', as: 'payments', onDelete: 'CASCADE' });
ClientPayment.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });
Booking.hasMany(ClientPayment, { foreignKey: 'bookingId', as: 'payments', onDelete: 'SET NULL' });
ClientPayment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

// Service reminders
Vehicle.hasMany(ServiceReminder, { foreignKey: 'vehicleId', as: 'serviceReminders', onDelete: 'CASCADE' });
ServiceReminder.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

module.exports = {
  User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment, SupportTicket,
  DamageLog, ClientPayment, ServiceReminder, sequelize,
};
