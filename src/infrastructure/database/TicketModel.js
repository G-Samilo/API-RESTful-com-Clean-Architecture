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
    allowNull: false,
    defaultValue: 'aberto'
  },
  prioridade: {
    type: DataTypes.ENUM('normal', 'alta'),
    allowNull: false,
    defaultValue: 'normal'
  },
  prazoHoras: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
});

// Um Usuário possui vários Chamados; cada Chamado pertence a um Usuário.
// Ao excluir o usuário, seus chamados são removidos em cascata.
UserModel.hasMany(TicketModel, { foreignKey: 'userId', as: 'chamados', onDelete: 'CASCADE' });
TicketModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'cliente' });

module.exports = TicketModel;
