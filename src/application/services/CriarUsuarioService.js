const User = require('../../domain/entities/User');
const { ConflictError } = require('../../domain/errors/AppError');

class CriarUsuarioService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async executar({ nome, email, plano }) {
    const user = new User({ nome, email, plano });

    const existente = await this.userRepository.buscarPorEmail(user.email);
    if (existente) {
      throw new ConflictError('Já existe um cliente cadastrado com este e-mail.');
    }

    return this.userRepository.criar(user);
  }
}

module.exports = CriarUsuarioService;
