class IniciarAtendimentoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new Error('Chamado não encontrado.');
    }

    // Usa a regra da própria entidade Ticket
    ticket.iniciarAtendimento();

    return await this.ticketRepository.atualizar(ticket);
  }
}

module.exports = IniciarAtendimentoService;