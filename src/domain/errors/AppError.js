/**
 * Erros de aplicação com código HTTP associado.
 * São lançados pelo domínio e pelos casos de uso e traduzidos em resposta HTTP
 * pelo middleware global de erros (src/interfaces/middlewares/errorHandler.js).
 */
class AppError extends Error {
  constructor(message, statusCode = 500, detalhes) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.detalhes = detalhes;
  }
}

/** 400 - dados de entrada inválidos. */
class ValidationError extends AppError {
  constructor(message, detalhes) {
    super(message, 400, detalhes);
  }
}

/** 404 - recurso inexistente. */
class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404);
  }
}

/** 409 - conflito com dados já existentes (ex.: e-mail duplicado). */
class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}

/** 422 - violação de regra de negócio. */
class BusinessRuleError extends AppError {
  constructor(message) {
    super(message, 422);
  }
}

module.exports = { AppError, ValidationError, NotFoundError, ConflictError, BusinessRuleError };
