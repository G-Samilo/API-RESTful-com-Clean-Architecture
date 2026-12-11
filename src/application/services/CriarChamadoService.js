const Ticket = require('../../domain/entities/Ticket');
const { obterEstrategiaSla } = require('../../domain/strategies/SlaStrategy');
const { NotFoundError, BusinessRuleError } = require('../../domain/errors/AppError');

/**
 * Caso de uso: abrir um chamado.
 * GRASP - Creator: o serviço cria a entidade Ticket porque possui os dados para inicializá-la.
 * SOLID - DIP: depende de repositórios injetados, não de implementações concretas.
 */
class CriarChamadoService {
  constructor(ticketRepository, userRepository) {
    this.ticketRepository = ticketRepository;
    this.userRepository = userRepository;
  }

  async executar({ titulo, descricao, userId }) {
    const usuario = await this.userRepository.buscarPorId(userId);
    if (!usuario) {
      throw new NotFoundError('Cliente não encontrado.');
    }

    // Regra de negócio: plano comum só pode ter no máximo 2 chamados em aberto
    const emAberto = await this.ticketRepository.contarChamadosAbertosPorUsuario(userId);
    if (!usuario.podeAbrirNovoChamado(emAberto)) {
      throw new BusinessRuleError(
        'Clientes do plano comum podem ter no máximo 2 chamados em aberto simultaneamente.'
      );
    }

    // Strategy: prioridade e prazo (SLA) variam conforme o plano do cliente
    const { prioridade, prazoHoras } = obterEstrategiaSla(usuario.plano).calcular();

    const novoTicket = new Ticket({ titulo, descricao, prioridade, prazoHoras, userId });
    return this.ticketRepository.criar(novoTicket);
  }
}

module.exports = CriarChamadoService;
