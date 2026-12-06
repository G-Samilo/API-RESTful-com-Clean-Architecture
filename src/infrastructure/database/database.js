const { Sequelize } = require('sequelize');

class Database {
  constructor() {
    // Se já existir uma conexão criada antes, ele devolve a mesma (Isso é o Singleton!)
    if (Database.instance) {
      return Database.instance;
    }

    // Se for a primeira vez, cria a conexão com o SQLite
    this.sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: './database.sqlite',
      logging: false // Deixa o terminal mais limpo, sem mostrar todo SQL rodado
    });

    // Guarda essa conexão na memória para reutilizar depois
    Database.instance = this;
  }

  getConnection() {
    return this.sequelize;
  }
}

// Exporta já a conexão única pronta para uso
const databaseInstance = new Database();
module.exports = databaseInstance.getConnection();