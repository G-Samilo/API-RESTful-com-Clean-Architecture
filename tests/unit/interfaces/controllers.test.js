const TicketController = require('../../../src/interfaces/controllers/TicketController');
const UserController = require('../../../src/interfaces/controllers/UserController');

function criarRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}
const servico = (retorno) => ({ executar: jest.fn().mockResolvedValue(retorno) });

describe('TicketController (use cases mockados)', () => {
  let services;
  let controller;

  beforeEach(() => {
    services = {
      criarChamadoService: servico({ id: 1 }),
      listarChamadosService: servico([{ id: 1 }]),
      obterChamadoService: servico({ id: 1 }),
      atualizarChamadoService: servico({ id: 1 }),
      iniciarAtendimentoService: servico({ id: 1 }),
      resolverChamadoService: servico({ id: 1 }),
      reabrirChamadoService: servico({ id: 1 }),
      excluirChamadoService: servico({ mensagem: 'ok' })
    };
    controller = new TicketController(services);
  });

  test('criar responde 201', async () => {
    const res = criarRes();
    await controller.criar({ body: { titulo: 'a', descricao: 'b', userId: 1 } }, res);
    expect(services.criarChamadoService.executar).toHaveBeenCalledWith({
      titulo: 'a',
      descricao: 'b',
      userId: 1
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test('listar converte filtros e responde 200', async () => {
    const res = criarRes();
    await controller.listar({ query: { status: 'aberto', userId: '3' } }, res);
    expect(services.listarChamadosService.executar).toHaveBeenCalledWith({
      status: 'aberto',
      userId: 3
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('listar sem filtros envia objeto vazio', async () => {
    await controller.listar({ query: {} }, criarRes());
    expect(services.listarChamadosService.executar).toHaveBeenCalledWith({});
  });

  test.each([
    ['buscarPorId', 'obterChamadoService'],
    ['iniciarAtendimento', 'iniciarAtendimentoService'],
    ['resolver', 'resolverChamadoService'],
    ['reabrir', 'reabrirChamadoService'],
    ['excluir', 'excluirChamadoService']
  ])('%s converte o id e responde 200', async (metodo, servicoNome) => {
    const res = criarRes();
    await controller[metodo]({ params: { id: '7' } }, res);
    expect(services[servicoNome].executar).toHaveBeenCalledWith(7);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('atualizar repassa id, título e descrição', async () => {
    const res = criarRes();
    await controller.atualizar({ params: { id: '2' }, body: { titulo: 'a', descricao: 'b' } }, res);
    expect(services.atualizarChamadoService.executar).toHaveBeenCalledWith(2, {
      titulo: 'a',
      descricao: 'b'
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('erros dos use cases sobem para o middleware global', async () => {
    services.criarChamadoService.executar.mockRejectedValue(new Error('falhou'));
    await expect(controller.criar({ body: {} }, criarRes())).rejects.toThrow('falhou');
  });
});

describe('UserController (use cases mockados)', () => {
  let services;
  let controller;

  beforeEach(() => {
    services = {
      criarUsuarioService: servico({ id: 1 }),
      listarUsuariosService: servico([]),
      obterUsuarioService: servico({ id: 1 }),
      atualizarUsuarioService: servico({ id: 1 }),
      excluirUsuarioService: servico({ mensagem: 'ok' })
    };
    controller = new UserController(services);
  });

  test('criar responde 201', async () => {
    const res = criarRes();
    await controller.criar({ body: { nome: 'a', email: 'a@a.com', plano: 'comum' } }, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test('listar, buscarPorId, atualizar e excluir respondem 200', async () => {
    for (const [metodo, req] of [
      ['listar', {}],
      ['buscarPorId', { params: { id: '1' } }],
      ['atualizar', { params: { id: '1' }, body: { nome: 'a' } }],
      ['excluir', { params: { id: '1' } }]
    ]) {
      const res = criarRes();
      await controller[metodo](req, res);
      expect(res.status).toHaveBeenCalledWith(200);
    }
    expect(services.atualizarUsuarioService.executar).toHaveBeenCalledWith(1, { nome: 'a' });
  });
});
