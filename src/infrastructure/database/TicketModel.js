const { DataTypes } = require('sequelize');
const sequelize = require('./database');
const UserModel = require('./UserModel');

const TicketModel = sequelize.define('Ticket', {
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('aberto', 'em_atendimento', 'resolvido'),
    defaultValue: 'aberto'
  },
  prioridade: {
    type: DataTypes.ENUM('normal', 'alta'),
    defaultValue: 'normal'
  },
  prazoHoras: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
});

// Relacionamento: Um Usuário pode ter vários Chamados, e cada Chamado pertence a um Usuário
UserModel.hasMany(TicketModel, { foreignKey: 'userId', as: 'chamados' });
TicketModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'cliente' });

module.exports = TicketModel;