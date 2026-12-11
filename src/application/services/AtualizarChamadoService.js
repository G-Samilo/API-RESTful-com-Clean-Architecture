const { NotFoundError } = require('../../domain/errors/AppError');

class AtualizarChamadoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id, { titulo, descricao }) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new NotFoundError('Chamado não encontrado.');
    }

    // A regra (não editar chamado resolvido) pertence à entidade
    ticket.editar({ titulo, descricao });

    return this.ticketRepository.atualizar(ticket);
  }
}

module.exports = AtualizarChamadoService;
