const express = require('express');
const swaggerUi = require('swagger-ui-express');
const sequelize = require('./infrastructure/database/database');
const UserController = require('./interfaces/controllers/UserController');
const TicketController = require('./interfaces/controllers/TicketController');
const { validarUsuario, validarChamado } = require('./interfaces/middlewares/validations');

// Carrega o arquivo do Swagger (se ainda não foi gerado, evita quebrar o app)
let swaggerFile = {};
try {
  swaggerFile = require('../swagger-output.json');
} catch (e) {
  console.log('Arquivo swagger-output.json ainda não gerado.');
}

const app = express();
app.use(express.json());

// Rota da documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

// Rotas de Clientes (Usuários)
app.post('/usuarios', validarUsuario, (req, res) => UserController.criar(req, res));
app.get('/usuarios', (req, res) => UserController.listar(req, res));

// Rotas de Chamados de Suporte (Tickets)
app.post('/chamados', validarChamado, (req, res) => TicketController.criar(req, res));
app.get('/chamados', (req, res) => TicketController.listar(req, res));
app.put('/chamados/:id', (req, res) => TicketController.atualizar(req, res));
app.patch('/chamados/:id/iniciar', (req, res) => TicketController.iniciarAtendimento(req, res));
app.patch('/chamados/:id/resolver', (req, res) => TicketController.resolver(req, res));
app.delete('/chamados/:id', (req, res) => TicketController.excluir(req, res));

// Sincroniza o banco de dados e inicia o servidor (apenas se não estiver rodando testes)
if (require.main === module) {
  sequelize.sync().then(() => {
    const PORT = 3000;
    app.listen(PORT, () => {
      console.log(`Servidor de Suporte Técnico rodando em http://localhost:${PORT}`);
      console.log(`Documentação Swagger em http://localhost:${PORT}/api-docs`);
    });
  });
}

module.exports = app;