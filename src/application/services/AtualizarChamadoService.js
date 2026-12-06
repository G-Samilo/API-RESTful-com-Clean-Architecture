class AtualizarChamadoService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(id, { titulo, descricao }) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new Error('Chamado não encontrado.');
    }

    if (ticket.status === 'resolvido') {
      throw new Error('Não é possível editar um chamado que já foi resolvido.');
    }

    if (titulo) ticket.titulo = titulo;
    if (descricao) ticket.descricao = descricao;

    return await this.ticketRepository.atualizar(ticket);
  }
}

module.exports = AtualizarChamadoService;