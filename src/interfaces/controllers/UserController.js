const UserRepository = require('../../infrastructure/repositories/UserRepository');

class UserController {
  constructor() {
    this.userRepository = new UserRepository();
  }

  async criar(req, res) {
    try {
      const { nome, email, plano } = req.body;
      const novoUsuario = await this.userRepository.criar({
        nome,
        email,
        plano: plano || 'comum'
      });
      return res.status(201).json(novoUsuario);
    } catch (error) {
      return res.status(400).json({ erro: error.message });
    }
  }

  async listar(req, res) {
    try {
      const usuarios = await this.userRepository.listarTodos();
      return res.status(200).json(usuarios);
    } catch (error) {
      return res.status(500).json({ erro: error.message });
    }
  }
}

module.exports = new UserController();