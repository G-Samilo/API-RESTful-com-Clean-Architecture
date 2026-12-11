const { NotFoundError, BusinessRuleError } = require('../../domain/errors/AppError');

class ExcluirUsuarioService {
  constructor(userRepository, ticketRepository) {
    this.userRepository = userRepository;
    this.ticketRepository = ticketRepository;
  }

  async executar(id) {
    const user = await this.userRepository.buscarPorId(id);
    if (!user) {
      throw new NotFoundError('Cliente não encontrado.');
    }

    // Regra de negócio: não remover cliente que ainda possui chamados em andamento
    const emAberto = await this.ticketRepository.contarChamadosAbertosPorUsuario(id);
    if (emAberto > 0) {
      throw new BusinessRuleError('Não é possível excluir um cliente com chamados em aberto.');
    }

    await this.userRepository.excluir(id);
    return { mensagem: 'Cliente excluído com sucesso.' };
  }
}

module.exports = ExcluirUsuarioService;
