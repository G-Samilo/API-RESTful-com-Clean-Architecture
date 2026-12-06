const Ticket = require('../../domain/entities/Ticket');
const { obterEstrategiaSla } = require('../../domain/strategies/SlaStrategy');

class CriarChamadoService {
  constructor(ticketRepository, userRepository) {
    this.ticketRepository = ticketRepository;
    this.userRepository = userRepository;
  }

  async executar({ titulo, descricao, userId }) {
    // 1. Verifica se o cliente existe
    const usuario = await this.userRepository.buscarPorId(userId);
    if (!usuario) {
      throw new Error('Cliente não encontrado.');
    }

    // 2. Regra de negócio: Cliente comum só pode ter no máximo 2 chamados em aberto
    if (usuario.plano === 'comum') {
      const chamadosAbertos = await this.ticketRepository.contarChamadosAbertosPorUsuario(userId);
      if (chamadosAbertos >= 2) {
        throw new Error('Clientes do plano comum podem ter no máximo 2 chamados em aberto simultaneamente.');
      }
    }

    // 3. Usa o padrão Strategy para calcular prioridade e prazo conforme o plano do cliente
    const estrategiaSla = obterEstrategiaSla(usuario.plano);
    const { prioridade, prazoHoras } = estrategiaSla.calcular();

    // 4. Cria a entidade Ticket validada e salva no banco
    const novoTicket = new Ticket({
      titulo,
      descricao,
      prioridade,
      prazoHoras,
      userId
    });

    return await this.ticketRepository.criar(novoTicket);
  }
}

module.exports = CriarChamadoService;