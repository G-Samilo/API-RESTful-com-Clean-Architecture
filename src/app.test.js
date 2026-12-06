const request = require('supertest');
const app = require('./index');
const sequelize = require('./infrastructure/database/database');

beforeAll(async () => {
  // Recria o banco limpo antes de rodar os testes
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('API de Suporte Técnico (Helpdesk) - Testes das Regras de Negócio', () => {
  let clienteComumId;
  let clienteVipId;
  let chamadoComumId;

  test('1. Deve cadastrar um cliente Comum e um cliente VIP', async () => {
    const resComum = await request(app).post('/usuarios').send({
      nome: 'João Silva',
      email: 'joao@email.com',
      plano: 'comum'
    });
    expect(resComum.statusCode).toBe(201);
    expect(resComum.body.plano).toBe('comum');
    clienteComumId = resComum.body.id;

    const resVip = await request(app).post('/usuarios').send({
      nome: 'Maria Empresa',
      email: 'maria@vip.com',
      plano: 'vip'
    });
    expect(resVip.statusCode).toBe(201);
    expect(resVip.body.plano).toBe('vip');
    clienteVipId = resVip.body.id;
  });

  test('2. Deve aplicar Strategy: Prazo de 24h para Comum e 4h para VIP', async () => {
    const chamadoComum = await request(app).post('/chamados').send({
      titulo: 'Impressora não imprime',
      descricao: 'A impressora do caixa parou de responder.',
      userId: clienteComumId
    });
    expect(chamadoComum.statusCode).toBe(201);
    expect(chamadoComum.body.prioridade).toBe('normal');
    expect(chamadoComum.body.prazoHoras).toBe(24);
    chamadoComumId = chamadoComum.body.id;

    const chamadoVip = await request(app).post('/chamados').send({
      titulo: 'Servidor fora do ar',
      descricao: 'Sistema principal caiu.',
      userId: clienteVipId
    });
    expect(chamadoVip.statusCode).toBe(201);
    expect(chamadoVip.body.prioridade).toBe('alta');
    expect(chamadoVip.body.prazoHoras).toBe(4);
  });

  test('3. Regra de Negócio: Deve bloquear o 3º chamado aberto para cliente Comum', async () => {
    // Abre o 2º chamado (permitido)
    const segundo = await request(app).post('/chamados').send({
      titulo: 'Mouse quebrado',
      descricao: 'Botão esquerdo falhando.',
      userId: clienteComumId
    });
    expect(segundo.statusCode).toBe(201);

    // Tenta abrir o 3º chamado (deve ser bloqueado com erro 400)
    const terceiro = await request(app).post('/chamados').send({
      titulo: 'Monitor piscando',
      descricao: 'Tela falhando.',
      userId: clienteComumId
    });
    expect(terceiro.statusCode).toBe(400);
    expect(terceiro.body.erro).toMatch(/máximo 2 chamados/);
  });

  test('4. Fluxo de Status: Deve iniciar atendimento, bloquear exclusão em atendimento e depois resolver', async () => {
    // Inicia atendimento
    const iniciar = await request(app).patch(`/chamados/${chamadoComumId}/iniciar`);
    expect(iniciar.statusCode).toBe(200);
    expect(iniciar.body.status).toBe('em_atendimento');

    // Tenta excluir enquanto está em atendimento (deve bloquear)
    const tentarExcluir = await request(app).delete(`/chamados/${chamadoComumId}`);
    expect(tentarExcluir.statusCode).toBe(400);

    // Resolve o chamado
    const resolver = await request(app).patch(`/chamados/${chamadoComumId}/resolver`);
    expect(resolver.statusCode).toBe(200);
    expect(resolver.body.status).toBe('resolvido');
  });
});