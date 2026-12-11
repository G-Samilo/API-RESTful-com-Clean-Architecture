const TicketModel = require('../database/TicketModel');
const Ticket = require('../../domain/entities/Ticket');

/**
 * Repository: abstrai o acesso ao banco e devolve entidades de domínio.
 */
class TicketRepository {
  toEntity(registro) {
    return registro ? new Ticket(registro.toJSON()) : null;
  }

  async criar(ticket) {
    const registro = await TicketModel.create({
      titulo: ticket.titulo,
      descricao: ticket.descricao,
      status: ticket.status,
      prioridade: ticket.prioridade,
      prazoHoras: ticket.prazoHoras,
      userId: ticket.userId
    });
    return this.toEntity(registro);
  }

  async listarTodos({ status, userId } = {}) {
    const where = {};
    if (status) where.status = status;
    if (userId) where.userId = userId;

    const registros = await TicketModel.findAll({ where, order: [['id', 'ASC']] });
    return registros.map((registro) => this.toEntity(registro));
  }

  async buscarPorId(id) {
    return this.toEntity(await TicketModel.findByPk(id));
  }

  async contarChamadosAbertosPorUsuario(userId) {
    return TicketModel.count({
      where: { userId, status: ['aberto', 'em_atendimento'] }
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
    return TicketModel.destroy({ where: { id } });
  }
}

module.exports = TicketRepository;
