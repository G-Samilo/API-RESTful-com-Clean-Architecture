const { NotFoundError, BusinessRuleError } = require('../../domain/errors/AppError');

/**
 * Caso de uso desenvolvido seguindo TDD (ver docs/TDD.md).
 * Reabre um chamado resolvido, respeitando o limite de chamados em aberto do plano comum.
 */
class ReabrirChamadoService {
  constructor(ticketRepository, userRepository) {
    this.ticketRepository = ticketRepository;
    this.userRepository = userRepository;
  }

  async executar(id) {
    const ticket = await this.ticketRepository.buscarPorId(id);
    if (!ticket) {
      throw new NotFoundError('Chamado não encontrado.');
    }

    ticket.reabrir();

    const usuario = await this.userRepository.buscarPorId(ticket.userId);
    const emAberto = await this.ticketRepository.contarChamadosAbertosPorUsuario(ticket.userId);
    if (!usuario.podeAbrirNovoChamado(emAberto)) {
      throw new BusinessRuleError(
        'Não é possível reabrir: clientes do plano comum podem ter no máximo 2 chamados em aberto.'
      );
    }

    return this.ticketRepository.atualizar(ticket);
  }
}

module.exports = ReabrirChamadoService;
