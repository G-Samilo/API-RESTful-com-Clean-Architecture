const { Sequelize } = require('sequelize');

/**
 * Padrão GoF: SINGLETON
 * Garante uma única instância de conexão com o banco em toda a aplicação.
 * Em testes (NODE_ENV=test) usa SQLite em memória, isolando os testes do arquivo real.
 */
class Database {
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }

    const storage =
      process.env.NODE_ENV === 'test' ? ':memory:' : process.env.DB_STORAGE || './database.sqlite';

    this.sequelize = new Sequelize({
      dialect: 'sqlite',
      storage,
      logging: false
    });

    Database.instance = this;
  }

  static getInstance() {
    return new Database();
  }

  getConnection() {
    return this.sequelize;
  }
}

module.exports = Database.getInstance().getConnection();
module.exports.Database = Database;
