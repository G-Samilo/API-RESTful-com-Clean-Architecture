const { NotFoundError } = require('../../domain/errors/AppError');

class ObterUsuarioService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async executar(id) {
    const user = await this.userRepository.buscarPorId(id);
    if (!user) {
      throw new NotFoundError('Cliente não encontrado.');
    }
    return user;
  }
}

module.exports = ObterUsuarioService;
