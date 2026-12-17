const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DamageLog = sequelize.define('DamageLog', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tripId:      { type: DataTypes.INTEGER, allowNull: false, references: { model: 'trips', key: 'id' }, onDelete: 'CASCADE' },
  phase:       { type: DataTypes.ENUM('before', 'after'), allowNull: false },
  description: { type: DataTypes.TEXT },
  photoUrl:    { type: DataTypes.STRING, allowNull: false },
}, {
  tableName: 'damage_logs',
  timestamps: true,
  indexes: [{ fields: ['tripId'] }, { fields: ['phase'] }],
});

module.exports = DamageLog;
