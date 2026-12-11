const sequelize = require('./infrastructure/database/database');
const { criarContainer } = require('./container');
const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  await sequelize.sync();
  const app = createApp(criarContainer());

  app.listen(PORT, () => {
    console.log(`Servidor de Suporte Técnico rodando em http://localhost:${PORT}`);
    console.log(`Documentação Swagger em http://localhost:${PORT}/api-docs`);
  });
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar a aplicação:', erro);
  process.exit(1);
});
