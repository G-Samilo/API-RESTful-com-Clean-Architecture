const { NotFoundError } = require('../../domain/errors/AppError');

class ExcluirChamadoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new NotFoundError('Chamado não encontrado.');
    }

    ticket.garantirPodeSerExcluido();

    await this.ticketRepository.excluir(id);
    return { mensagem: 'Chamado excluído com sucesso.' };
  }
}

module.exports = ExcluirChamadoService;
