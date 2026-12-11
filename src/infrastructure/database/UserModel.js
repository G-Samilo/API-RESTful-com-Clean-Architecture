const { DataTypes } = require('sequelize');
const sequelize = require('./database');

const UserModel = sequelize.define('User', {
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  plano: {
    type: DataTypes.ENUM('comum', 'vip'),
    defaultValue: 'comum',
    allowNull: false
  }
});

module.exports = UserModel;
