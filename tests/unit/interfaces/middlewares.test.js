const { z } = require('zod');
const validate = require('../../../src/interfaces/middlewares/validate');
const errorHandler = require('../../../src/interfaces/middlewares/errorHandler');
const notFound = require('../../../src/interfaces/middlewares/notFound');
const {
  AppError,
  ValidationError,
  NotFoundError,
  ConflictError,
  BusinessRuleError
} = require('../../../src/domain/errors/AppError');

function criarRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('middleware validate (Zod)', () => {
  const schema = z.object({ nome: z.string({ error: 'nome obrigatório' }).trim().min(1) });

  test('chama next() e substitui o body pelo valor tratado quando válido', () => {
    const req = { body: { nome: '  Ana  ' } };
    const next = jest.fn();
    validate(schema)(req, {}, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ nome: 'Ana' });
  });

  test('envia ValidationError (400) com detalhes quando inválido', () => {
    const next = jest.fn();
    validate(schema)({ body: {} }, {}, next);
    const erro = next.mock.calls[0][0];
    expect(erro).toBeInstanceOf(ValidationError);
    expect(erro.statusCode).toBe(400);
    expect(erro.message).toBe('nome obrigatório');
    expect(erro.detalhes).toEqual([{ campo: 'nome', mensagem: 'nome obrigatório' }]);
  });

  test('valida params e query sem alterá-los', () => {
    const req = { params: { id: '5' }, query: { q: 'x' } };
    const next = jest.fn();
    validate(z.object({ id: z.coerce.number() }), 'params')(req, {}, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.params.id).toBe('5');
  });
});

describe('middleware errorHandler', () => {
  test.each([
    [new ValidationError('inválido', [{ campo: 'a', mensagem: 'b' }]), 400],
    [new NotFoundError('não achou'), 404],
    [new ConflictError('duplicado'), 409],
    [new BusinessRuleError('regra'), 422],
    [new AppError('custom', 418), 418]
  ])('traduz %p em HTTP %i', (erro, status) => {
    const res = criarRes();
    errorHandler(erro, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ erro: erro.message }));
  });

  test('inclui "detalhes" apenas quando existirem', () => {
    const res = criarRes();
    errorHandler(new ValidationError('x', [{ campo: 'a', mensagem: 'b' }]), {}, res, jest.fn());
    expect(res.json.mock.calls[0][0].detalhes).toHaveLength(1);

    const res2 = criarRes();
    errorHandler(new NotFoundError('x'), {}, res2, jest.fn());
    expect(res2.json.mock.calls[0][0]).toEqual({ erro: 'x' });
  });

  test('JSON malformado vira 400', () => {
    const res = criarRes();
    errorHandler({ type: 'entity.parse.failed' }, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('violação de unicidade do banco vira 409', () => {
    const res = criarRes();
    errorHandler({ name: 'SequelizeUniqueConstraintError' }, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(409);
  });

  test('erro desconhecido vira 500 sem vazar detalhes internos', () => {
    const res = criarRes();
    errorHandler(new Error('segredo interno'), {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: 'Erro interno do servidor.' });
  });

  test('registra no console fora do ambiente de teste', () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    errorHandler(new Error('x'), {}, criarRes(), jest.fn());
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
    process.env.NODE_ENV = original;
  });
});

describe('middleware notFound', () => {
  test('encaminha NotFoundError com método e rota', () => {
    const next = jest.fn();
    notFound({ method: 'GET', originalUrl: '/x' }, {}, next);
    const erro = next.mock.calls[0][0];
    expect(erro).toBeInstanceOf(NotFoundError);
    expect(erro.message).toContain('GET /x');
  });
});
