const UserModel = require('../database/UserModel');

class UserRepository {
  async criar(dadosUsuario) {
    return await UserModel.create(dadosUsuario);
  }

  async listarTodos() {
    return await UserModel.findAll();
  }

  async buscarPorId(id) {
    return await UserModel.findByPk(id);
  }
}

module.exports = UserRepository;