const CriarChamadoService = require('../../../src/application/services/CriarChamadoService');
const { NotFoundError, BusinessRuleError } = require('../../../src/domain/errors/AppError');
const {
  criarUser,
  criarTicketRepositoryMock,
  criarUserRepositoryMock
} = require('../../helpers/factories');

describe('CriarChamadoService', () => {
  let ticketRepository;
  let userRepository;
  let service;
  const dados = { titulo: 'Servidor fora do ar', descricao: 'Sistema principal caiu.', userId: 1 };

  beforeEach(() => {
    ticketRepository = criarTicketRepositoryMock();
    userRepository = criarUserRepositoryMock();
    service = new CriarChamadoService(ticketRepository, userRepository);
  });

  test('cliente comum recebe prioridade normal e prazo de 24h', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'comum' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(0);

    const chamado = await service.executar(dados);

    expect(chamado).toMatchObject({ prioridade: 'normal', prazoHoras: 24, status: 'aberto' });
    expect(ticketRepository.criar).toHaveBeenCalledTimes(1);
  });

  test('cliente VIP recebe prioridade alta e prazo de 4h', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'vip' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(0);

    const chamado = await service.executar(dados);

    expect(chamado).toMatchObject({ prioridade: 'alta', prazoHoras: 4 });
  });

  test('cliente comum com 2 chamados em aberto não pode abrir o terceiro', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'comum' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(2);

    await expect(service.executar(dados)).rejects.toThrow(BusinessRuleError);
    expect(ticketRepository.criar).not.toHaveBeenCalled();
  });

  test('cliente VIP pode abrir chamados além de 2', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'vip' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(10);

    await expect(service.executar(dados)).resolves.toBeDefined();
    expect(ticketRepository.criar).toHaveBeenCalled();
  });

  test('lança NotFoundError quando o cliente não existe', async () => {
    userRepository.buscarPorId.mockResolvedValue(null);

    await expect(service.executar(dados)).rejects.toThrow(NotFoundError);
    expect(ticketRepository.criar).not.toHaveBeenCalled();
  });
});
