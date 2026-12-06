const TicketModel = require('../database/TicketModel');
const UserModel = require('../database/UserModel');
const Ticket = require('../../domain/entities/Ticket');

class TicketRepository {
  async criar(dadosTicket) {
    const novoRegistro = await TicketModel.create(dadosTicket);
    return new Ticket(novoRegistro.toJSON());
  }

  async listarTodos() {
    const registros = await TicketModel.findAll({
      include: [{ model: UserModel, as: 'cliente', attributes: ['id', 'nome', 'email', 'plano'] }]
    });
    return registros;
  }

  async buscarPorId(id) {
    const registro = await TicketModel.findByPk(id);
    if (!registro) return null;
    return new Ticket(registro.toJSON());
  }

  async contarChamadosAbertosPorUsuario(userId) {
    return await TicketModel.count({
      where: {
        userId: userId,
        status: ['aberto', 'em_atendimento']
      }
    });
  }

  async atualizar(ticket) {
    await TicketModel.update(
      {
        titulo: ticket.titulo,
        descricao: ticket.descricao,
        status: ticket.status,
        prioridade: ticket.prioridade,
        prazoHoras: ticket.prazoHoras
      },
      { where: { id: ticket.id } }
    );
    return ticket;
  }

  async excluir(id) {
    return await TicketModel.destroy({ where: { id } });
  }
}

module.exports = TicketRepository;