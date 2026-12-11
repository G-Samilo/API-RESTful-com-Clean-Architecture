const { NotFoundError } = require('../../domain/errors/AppError');

class IniciarAtendimentoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new NotFoundError('Chamado não encontrado.');
    }

    ticket.iniciarAtendimento();

    return this.ticketRepository.atualizar(ticket);
  }
}

module.exports = IniciarAtendimentoService;
