const { NotFoundError, ConflictError } = require('../../domain/errors/AppError');

class AtualizarUsuarioService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async executar(id, { nome, email, plano }) {
    const user = await this.userRepository.buscarPorId(id);
    if (!user) {
      throw new NotFoundError('Cliente não encontrado.');
    }

    user.atualizarDados({ nome, email, plano });

    const comMesmoEmail = await this.userRepository.buscarPorEmail(user.email);
    if (comMesmoEmail && comMesmoEmail.id !== user.id) {
      throw new ConflictError('Já existe um cliente cadastrado com este e-mail.');
    }

    return this.userRepository.atualizar(user);
  }
}

module.exports = AtualizarUsuarioService;
