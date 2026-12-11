const UserModel = require('../database/UserModel');
const User = require('../../domain/entities/User');

/**
 * Repository: abstrai o acesso ao banco e devolve entidades de domínio (nunca models do Sequelize).
 */
class UserRepository {
  toEntity(registro) {
    return registro ? new User(registro.toJSON()) : null;
  }

  async criar(user) {
    const registro = await UserModel.create({
      nome: user.nome,
      email: user.email,
      plano: user.plano
    });
    return this.toEntity(registro);
  }

  async listarTodos() {
    const registros = await UserModel.findAll({ order: [['id', 'ASC']] });
    return registros.map((registro) => this.toEntity(registro));
  }

  async buscarPorId(id) {
    return this.toEntity(await UserModel.findByPk(id));
  }

  async buscarPorEmail(email) {
    return this.toEntity(await UserModel.findOne({ where: { email } }));
  }

  async atualizar(user) {
    await UserModel.update(
      { nome: user.nome, email: user.email, plano: user.plano },
      { where: { id: user.id } }
    );
    return user;
  }

  async excluir(id) {
    return UserModel.destroy({ where: { id } });
  }
}

module.exports = UserRepository;
