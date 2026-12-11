const request = require('supertest');
const sequelize = require('../../src/infrastructure/database/database');
const { criarContainer } = require('../../src/container');
const { createApp } = require('../../src/app');

const app = createApp(criarContainer());

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

async function criarCliente(plano, sufixo) {
  const res = await request(app)
    .post('/usuarios')
    .send({ nome: `Cliente ${sufixo}`, email: `cliente${sufixo}@email.com`, plano });
  return res.body.id;
}

async function abrirChamado(userId, titulo = 'Problema') {
  return request(app)
    .post('/chamados')
    .send({ titulo, descricao: 'Descrição do problema', userId });
}

describe('API de Suporte Técnico - integração', () => {
  describe('Usuários (CRUD)', () => {
    let id;

    test('POST /usuarios cria cliente (201) com plano padrão "comum"', async () => {
      const res = await request(app)
        .post('/usuarios')
        .send({ nome: '  João Silva ', email: 'JOAO@email.com' });
      expect(res.statusCode).toBe(201);
      expect(res.body).toMatchObject({
        nome: 'João Silva',
        email: 'joao@email.com',
        plano: 'comum'
      });
      id = res.body.id;
    });

    test('POST /usuarios rejeita e-mail duplicado (409)', async () => {
      const res = await request(app)
        .post('/usuarios')
        .send({ nome: 'Outro', email: 'joao@email.com' });
      expect(res.statusCode).toBe(409);
    });

    test.each([
      ['sem nome', { email: 'a@a.com' }],
      ['e-mail inválido', { nome: 'A', email: 'invalido' }],
      ['plano inválido', { nome: 'A', email: 'a@a.com', plano: 'gold' }]
    ])('POST /usuarios %s (400)', async (_nome, corpo) => {
      const res = await request(app).post('/usuarios').send(corpo);
      expect(res.statusCode).toBe(400);
      expect(res.body.erro).toBeDefined();
      expect(res.body.detalhes).toBeInstanceOf(Array);
    });

    test('POST /usuarios sem corpo (400)', async () => {
      const res = await request(app).post('/usuarios');
      expect(res.statusCode).toBe(400);
    });

    test('POST /usuarios com JSON malformado (400)', async () => {
      const res = await request(app)
        .post('/usuarios')
        .set('Content-Type', 'application/json')
        .send('{ invalido');
      expect(res.statusCode).toBe(400);
      expect(res.body.erro).toMatch(/JSON/);
    });

    test('GET /usuarios lista clientes (200)', async () => {
      const res = await request(app).get('/usuarios');
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });

    test('GET /usuarios/:id retorna o cliente (200)', async () => {
      const res = await request(app).get(`/usuarios/${id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(id);
    });

    test('GET /usuarios/:id inexistente (404) e id inválido (400)', async () => {
      expect((await request(app).get('/usuarios/9999')).statusCode).toBe(404);
      expect((await request(app).get('/usuarios/abc')).statusCode).toBe(400);
    });

    test('PUT /usuarios/:id atualiza o cliente (200)', async () => {
      const res = await request(app)
        .put(`/usuarios/${id}`)
        .send({ nome: 'João Atualizado', email: 'joao@email.com', plano: 'vip' });
      expect(res.statusCode).toBe(200);
      expect(res.body).toMatchObject({ nome: 'João Atualizado', plano: 'vip' });
    });

    test('PUT /usuarios/:id com e-mail de outro cliente (409) e inexistente (404)', async () => {
      await request(app).post('/usuarios').send({ nome: 'Maria', email: 'maria@email.com' });
      const conflito = await request(app)
        .put(`/usuarios/${id}`)
        .send({ nome: 'João', email: 'maria@email.com', plano: 'comum' });
      expect(conflito.statusCode).toBe(409);

      const inexistente = await request(app)
        .put('/usuarios/9999')
        .send({ nome: 'X', email: 'x@x.com', plano: 'comum' });
      expect(inexistente.statusCode).toBe(404);
    });

    test('DELETE /usuarios/:id exclui cliente sem chamados (200) e depois retorna 404', async () => {
      const novo = await criarCliente('comum', 'del');
      const res = await request(app).delete(`/usuarios/${novo}`);
      expect(res.statusCode).toBe(200);
      expect((await request(app).get(`/usuarios/${novo}`)).statusCode).toBe(404);
    });

    test('DELETE /usuarios/:id com chamado em aberto é bloqueado (422)', async () => {
      const novo = await criarCliente('comum', 'bloq');
      await abrirChamado(novo);
      const res = await request(app).delete(`/usuarios/${novo}`);
      expect(res.statusCode).toBe(422);
    });

    test('DELETE /usuarios/:id remove também chamados já resolvidos (cascata)', async () => {
      const novo = await criarCliente('vip', 'casc');
      const chamado = (await abrirChamado(novo)).body;
      await request(app).patch(`/chamados/${chamado.id}/iniciar`);
      await request(app).patch(`/chamados/${chamado.id}/resolver`);

      expect((await request(app).delete(`/usuarios/${novo}`)).statusCode).toBe(200);
      expect((await request(app).get(`/chamados/${chamado.id}`)).statusCode).toBe(404);
    });
  });

  describe('Chamados - regras de negócio', () => {
    test('Strategy: cliente comum => normal/24h; VIP => alta/4h', async () => {
      const comum = await criarCliente('comum', 'sla1');
      const vip = await criarCliente('vip', 'sla2');

      const chamadoComum = await abrirChamado(comum);
      expect(chamadoComum.statusCode).toBe(201);
      expect(chamadoComum.body).toMatchObject({
        prioridade: 'normal',
        prazoHoras: 24,
        status: 'aberto'
      });

      const chamadoVip = await abrirChamado(vip);
      expect(chamadoVip.body).toMatchObject({ prioridade: 'alta', prazoHoras: 4 });
    });

    test('cliente comum não pode abrir o 3º chamado em aberto (422), VIP pode', async () => {
      const comum = await criarCliente('comum', 'lim1');
      expect((await abrirChamado(comum)).statusCode).toBe(201);
      expect((await abrirChamado(comum)).statusCode).toBe(201);
      const terceiro = await abrirChamado(comum);
      expect(terceiro.statusCode).toBe(422);
      expect(terceiro.body.erro).toMatch(/máximo 2 chamados/);

      const vip = await criarCliente('vip', 'lim2');
      for (let i = 0; i < 4; i += 1) {
        expect((await abrirChamado(vip)).statusCode).toBe(201);
      }
    });

    test('fluxo completo: iniciar -> bloqueia exclusão/edição indevidas -> resolver -> reabrir', async () => {
      const cliente = await criarCliente('comum', 'fluxo');
      const { id } = (await abrirChamado(cliente)).body;

      const iniciar = await request(app).patch(`/chamados/${id}/iniciar`);
      expect(iniciar.statusCode).toBe(200);
      expect(iniciar.body.status).toBe('em_atendimento');

      expect((await request(app).patch(`/chamados/${id}/iniciar`)).statusCode).toBe(422);
      expect((await request(app).delete(`/chamados/${id}`)).statusCode).toBe(422);

      const resolver = await request(app).patch(`/chamados/${id}/resolver`);
      expect(resolver.statusCode).toBe(200);
      expect(resolver.body.status).toBe('resolvido');

      const editar = await request(app)
        .put(`/chamados/${id}`)
        .send({ titulo: 'a', descricao: 'b' });
      expect(editar.statusCode).toBe(422);

      const reabrir = await request(app).patch(`/chamados/${id}/reabrir`);
      expect(reabrir.statusCode).toBe(200);
      expect(reabrir.body.status).toBe('aberto');
      expect((await request(app).patch(`/chamados/${id}/reabrir`)).statusCode).toBe(422);
    });

    test('não resolve chamado que ainda está aberto (422)', async () => {
      const cliente = await criarCliente('vip', 'res');
      const { id } = (await abrirChamado(cliente)).body;
      expect((await request(app).patch(`/chamados/${id}/resolver`)).statusCode).toBe(422);
    });

    test('reabrir respeita o limite de 2 chamados do plano comum (422)', async () => {
      const cliente = await criarCliente('comum', 'reab');
      const primeiro = (await abrirChamado(cliente)).body;
      await request(app).patch(`/chamados/${primeiro.id}/iniciar`);
      await request(app).patch(`/chamados/${primeiro.id}/resolver`);
      await abrirChamado(cliente);
      await abrirChamado(cliente);

      const res = await request(app).patch(`/chamados/${primeiro.id}/reabrir`);
      expect(res.statusCode).toBe(422);
    });
  });

  describe('Chamados - CRUD, validação e filtros', () => {
    let cliente;
    let chamadoId;

    beforeAll(async () => {
      cliente = await criarCliente('vip', 'crud');
    });

    test('POST /chamados cria chamado (201)', async () => {
      const res = await abrirChamado(cliente, 'Teclado quebrado');
      expect(res.statusCode).toBe(201);
      chamadoId = res.body.id;
    });

    test('POST /chamados para cliente inexistente (404)', async () => {
      expect((await abrirChamado(9999)).statusCode).toBe(404);
    });

    test.each([
      ['sem título', { descricao: 'd', userId: 1 }],
      ['título vazio', { titulo: '  ', descricao: 'd', userId: 1 }],
      ['sem descrição', { titulo: 't', userId: 1 }],
      ['userId inválido', { titulo: 't', descricao: 'd', userId: 'abc' }],
      ['userId negativo', { titulo: 't', descricao: 'd', userId: -1 }]
    ])('POST /chamados %s (400)', async (_nome, corpo) => {
      const res = await request(app).post('/chamados').send(corpo);
      expect(res.statusCode).toBe(400);
      expect(res.body.detalhes).toBeInstanceOf(Array);
    });

    test('GET /chamados lista, filtra por status e por cliente (200)', async () => {
      const todos = await request(app).get('/chamados');
      expect(todos.statusCode).toBe(200);
      expect(todos.body.length).toBeGreaterThan(0);

      const porCliente = await request(app).get(`/chamados?userId=${cliente}`);
      expect(porCliente.body.every((c) => c.userId === cliente)).toBe(true);

      const abertos = await request(app).get('/chamados?status=aberto');
      expect(abertos.body.every((c) => c.status === 'aberto')).toBe(true);
    });

    test('GET /chamados com filtro inválido (400)', async () => {
      expect((await request(app).get('/chamados?status=xyz')).statusCode).toBe(400);
    });

    test('GET /chamados/:id retorna (200), inexistente (404), inválido (400)', async () => {
      const ok = await request(app).get(`/chamados/${chamadoId}`);
      expect(ok.statusCode).toBe(200);
      expect(ok.body.titulo).toBe('Teclado quebrado');
      expect((await request(app).get('/chamados/9999')).statusCode).toBe(404);
      expect((await request(app).get('/chamados/abc')).statusCode).toBe(400);
    });

    test('PUT /chamados/:id atualiza (200), inexistente (404), inválido (400)', async () => {
      const ok = await request(app)
        .put(`/chamados/${chamadoId}`)
        .send({ titulo: 'Teclado trocado', descricao: 'Novo teclado instalado' });
      expect(ok.statusCode).toBe(200);
      expect(ok.body.titulo).toBe('Teclado trocado');

      expect(
        (await request(app).put('/chamados/9999').send({ titulo: 'a', descricao: 'b' })).statusCode
      ).toBe(404);
      expect(
        (await request(app).put(`/chamados/${chamadoId}`).send({ titulo: '' })).statusCode
      ).toBe(400);
    });

    test('DELETE /chamados/:id exclui (200) e depois retorna 404', async () => {
      expect((await request(app).delete(`/chamados/${chamadoId}`)).statusCode).toBe(200);
      expect((await request(app).delete(`/chamados/${chamadoId}`)).statusCode).toBe(404);
    });

    test('PATCH em chamado inexistente (404)', async () => {
      for (const acao of ['iniciar', 'resolver', 'reabrir']) {
        expect((await request(app).patch(`/chamados/9999/${acao}`)).statusCode).toBe(404);
      }
    });
  });

  describe('Infraestrutura da API', () => {
    test('rota inexistente retorna 404 padronizado', async () => {
      const res = await request(app).get('/rota-que-nao-existe');
      expect(res.statusCode).toBe(404);
      expect(res.body.erro).toMatch(/não encontrada/);
    });

    test('erro inesperado vira 500 sem vazar detalhes', async () => {
      const appComFalha = createApp({
        userController: { listar: async () => Promise.reject(new Error('falha interna')) },
        ticketController: {}
      });
      const res = await request(appComFalha).get('/usuarios');
      expect(res.statusCode).toBe(500);
      expect(res.body).toEqual({ erro: 'Erro interno do servidor.' });
    });

    test('documentação Swagger acessível em /api-docs', async () => {
      const res = await request(app).get('/api-docs/');
      expect(res.statusCode).toBe(200);
      expect(res.text).toContain('swagger-ui');
    });
  });
});
