const { DataTypes } = require('sequelize');
const { sequelize }  = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

const User = sequelize.define('User', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username: {
    type: DataTypes.STRING, allowNull: false, unique: true,
    set(v) { this.setDataValue('username', v.toLowerCase()); },
  },
  email: {
    type: DataTypes.STRING, allowNull: false, unique: true,
    validate: { isEmail: true },
    set(v) { this.setDataValue('email', v.toLowerCase()); },
  },
  password: { type: DataTypes.STRING, allowNull: false, validate: { len: [6, 100] } },
  role:     { type: DataTypes.ENUM('admin', 'operator'), defaultValue: 'operator' },
}, {
  tableName: 'users',
  timestamps: true,
  defaultScope: { attributes: { exclude: ['password'] } },
  scopes:       { withPassword: { attributes: {} } },
});

User.beforeCreate(async (u) => { if (u.password) u.password = await bcrypt.hash(u.password, 10); });
User.beforeUpdate(async (u) => { if (u.changed('password')) u.password = await bcrypt.hash(u.password, 10); });

User.prototype.comparePassword = function (plain) { return bcrypt.compare(plain, this.password); };
User.prototype.generateJWT = function () {
  return jwt.sign({ id: this.id, role: this.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

module.exports = User;
