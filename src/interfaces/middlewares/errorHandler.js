const { AppError } = require('../../domain/errors/AppError');

/**
 * Middleware global de tratamento de erros (deve ser o último registrado).
 * Traduz erros de domínio/aplicação em respostas HTTP padronizadas: { erro, detalhes? }.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const corpo = { erro: err.message };
    if (err.detalhes) corpo.detalhes = err.detalhes;
    return res.status(err.statusCode).json(corpo);
  }

  // JSON malformado enviado pelo cliente (body-parser do Express)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }

  // Violação de unicidade vinda do banco (ex.: corrida entre duas requisições com o mesmo e-mail)
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ erro: 'Registro duplicado.' });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = errorHandler;
