class ExcluirChamadoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new Error('Chamado não encontrado.');
    }

    if (ticket.status === 'em_atendimento') {
      throw new Error('Não é possível excluir um chamado que está em atendimento.');
    }

    await this.ticketRepository.excluir(id);
    return { mensagem: 'Chamado excluído com sucesso.' };
  }
}

module.exports = ExcluirChamadoService;