const User       = require('./User');
const Vehicle    = require('./Vehicle');
const Driver     = require('./Driver');
const Client     = require('./Client');
const Booking    = require('./Booking');
const Trip       = require('./Trip');
const Expense    = require('./Expense');
const EMIPayment = require('./EMIPayment');
const { sequelize } = require('../config/database');

// ─── Associations ─────────────────────────────────
Vehicle.hasMany(Booking,    { foreignKey: 'vehicleId', as: 'bookings',    onDelete: 'RESTRICT' });
Vehicle.hasMany(Expense,    { foreignKey: 'vehicleId', as: 'expenses',    onDelete: 'CASCADE'  });
Vehicle.hasMany(EMIPayment, { foreignKey: 'vehicleId', as: 'emiPayments', onDelete: 'CASCADE'  });

Driver.hasMany(Trip, { foreignKey: 'driverId', as: 'trips' });

Client.hasMany(Booking, { foreignKey: 'clientId', as: 'bookings' });

Booking.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });
Booking.belongsTo(Client,  { foreignKey: 'clientId',  as: 'client'  });
Booking.hasMany(Trip,      { foreignKey: 'bookingId', as: 'trips'   });

Trip.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });
Trip.belongsTo(Driver,  { foreignKey: 'driverId',  as: 'driver'  });

Expense.belongsTo(Vehicle,    { foreignKey: 'vehicleId', as: 'vehicle' });
EMIPayment.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

module.exports = { User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment, sequelize };
