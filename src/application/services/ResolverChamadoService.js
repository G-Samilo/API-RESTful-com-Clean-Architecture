const { NotFoundError } = require('../../domain/errors/AppError');

class ResolverChamadoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new NotFoundError('Chamado não encontrado.');
    }

    ticket.resolver();

    return this.ticketRepository.atualizar(ticket);
  }
}

module.exports = ResolverChamadoService;
