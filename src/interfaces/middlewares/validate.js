const { ValidationError } = require('../../domain/errors/AppError');

/**
 * Middleware de validação com Zod.
 * @param schema Schema do Zod
 * @param origem 'body' | 'params' | 'query'
 */
function validate(schema, origem = 'body') {
  return (req, res, next) => {
    const resultado = schema.safeParse(req[origem]);

    if (!resultado.success) {
      const detalhes = resultado.error.issues.map((issue) => ({
        campo: issue.path.join('.'),
        mensagem: issue.message
      }));
      return next(new ValidationError(detalhes[0].mensagem, detalhes));
    }

    // No Express 5 req.query é somente leitura; apenas o body é substituído pelo valor já tratado.
    if (origem === 'body') {
      req.body = resultado.data;
    }
    return next();
  };
}

module.exports = validate;
