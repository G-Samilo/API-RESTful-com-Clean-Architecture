class ListarChamadosService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar() {
    return await this.ticketRepository.listarTodos();
  }
}

module.exports = ListarChamadosService;