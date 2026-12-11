const ReabrirChamadoService = require('../../../src/application/services/ReabrirChamadoService');
const { NotFoundError, BusinessRuleError } = require('../../../src/domain/errors/AppError');
const {
  criarTicket,
  criarUser,
  criarTicketRepositoryMock,
  criarUserRepositoryMock
} = require('../../helpers/factories');

/**
 * Funcionalidade desenvolvida com TDD (vermelho -> verde -> refatoração).
 * O passo a passo está documentado em docs/TDD.md.
 */
describe('ReabrirChamadoService (TDD)', () => {
  let ticketRepository;
  let userRepository;
  let service;

  beforeEach(() => {
    ticketRepository = criarTicketRepositoryMock();
    userRepository = criarUserRepositoryMock();
    service = new ReabrirChamadoService(ticketRepository, userRepository);
  });

  test('reabre um chamado resolvido (status volta para "aberto")', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'resolvido' }));
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'comum' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(0);

    const resultado = await service.executar(10);

    expect(resultado.status).toBe('aberto');
    expect(ticketRepository.atualizar).toHaveBeenCalledWith(
      expect.objectContaining({ id: 10, status: 'aberto' })
    );
  });

  test('lança NotFoundError quando o chamado não existe', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(10)).rejects.toThrow(NotFoundError);
  });

  test('não reabre chamado que não está resolvido', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'aberto' }));
    await expect(service.executar(10)).rejects.toThrow(BusinessRuleError);
    expect(ticketRepository.atualizar).not.toHaveBeenCalled();
  });

  test('cliente comum com 2 chamados em aberto não pode reabrir outro', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'resolvido' }));
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'comum' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(2);

    await expect(service.executar(10)).rejects.toThrow(BusinessRuleError);
    expect(ticketRepository.atualizar).not.toHaveBeenCalled();
  });

  test('cliente VIP pode reabrir mesmo com muitos chamados em aberto', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'resolvido' }));
    userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'vip' }));
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(8);

    const resultado = await service.executar(10);
    expect(resultado.status).toBe('aberto');
  });
});
