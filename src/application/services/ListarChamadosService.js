class ListarChamadosService {
  constructor(ticketRepository) {
    this.ticketRepository = ticketRepository;
  }

  async executar(filtros = {}) {
    return this.ticketRepository.listarTodos(filtros);
  }
}

module.exports = ListarChamadosService;
