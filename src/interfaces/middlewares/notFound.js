const { NotFoundError } = require('../../domain/errors/AppError');

function notFound(req, res, next) {
  next(new NotFoundError(`Rota ${req.method} ${req.originalUrl} não encontrada.`));
}

module.exports = notFound;
