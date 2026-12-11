const { NotFoundError } = require('../../domain/errors/AppError');

class ObterChamadoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new NotFoundError('Chamado não encontrado.');
    }
    return ticket;
  }
}

module.exports = ObterChamadoService;
