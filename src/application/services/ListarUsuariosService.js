class ListarUsuariosService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async executar() {
    return this.userRepository.listarTodos();
  }
}

module.exports = ListarUsuariosService;
