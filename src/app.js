const express = require('express');
const swaggerUi = require('swagger-ui-express');
const userRoutes = require('./interfaces/routes/userRoutes');
const ticketRoutes = require('./interfaces/routes/ticketRoutes');
const notFound = require('./interfaces/middlewares/notFound');
const errorHandler = require('./interfaces/middlewares/errorHandler');

// Carrega a documentação gerada por "npm run swagger" (se ainda não existir, não quebra o app)
let swaggerFile = {};
try {
  swaggerFile = require('../swagger-output.json');
} catch {
  console.warn('Arquivo swagger-output.json não encontrado. Execute "npm run swagger".');
}

/**
 * Cria e configura a aplicação Express.
 * Recebe os controllers já montados (injeção de dependências), o que facilita os testes.
 */
function createApp({ userController, ticketController }) {
  const app = express();
  app.use(express.json());

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));

  app.use(userRoutes(userController));
  app.use(ticketRoutes(ticketController));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
