const IniciarAtendimentoService = require('../../../src/application/services/IniciarAtendimentoService');
const ResolverChamadoService = require('../../../src/application/services/ResolverChamadoService');
const { NotFoundError, BusinessRuleError } = require('../../../src/domain/errors/AppError');
const { criarTicket, criarTicketRepositoryMock } = require('../../helpers/factories');

describe('IniciarAtendimentoService', () => {
  let ticketRepository;
  let service;

  beforeEach(() => {
    ticketRepository = criarTicketRepositoryMock();
    service = new IniciarAtendimentoService(ticketRepository);
  });

  test('muda o chamado de "aberto" para "em_atendimento" e persiste', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'aberto' }));

    const resultado = await service.executar(10);

    expect(resultado.status).toBe('em_atendimento');
    expect(ticketRepository.atualizar).toHaveBeenCalledWith(
      expect.objectContaining({ id: 10, status: 'em_atendimento' })
    );
  });

  test('lança NotFoundError quando o chamado não existe', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(10)).rejects.toThrow(NotFoundError);
  });

  test('não inicia chamado que já está em atendimento', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'em_atendimento' }));
    await expect(service.executar(10)).rejects.toThrow(BusinessRuleError);
    expect(ticketRepository.atualizar).not.toHaveBeenCalled();
  });
});

describe('ResolverChamadoService', () => {
  let ticketRepository;
  let service;

  beforeEach(() => {
    ticketRepository = criarTicketRepositoryMock();
    service = new ResolverChamadoService(ticketRepository);
  });

  test('muda o chamado de "em_atendimento" para "resolvido" e persiste', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'em_atendimento' }));

    const resultado = await service.executar(10);

    expect(resultado.status).toBe('resolvido');
    expect(ticketRepository.atualizar).toHaveBeenCalledTimes(1);
  });

  test('lança NotFoundError quando o chamado não existe', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(10)).rejects.toThrow(NotFoundError);
  });

  test('não resolve chamado que ainda está aberto', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'aberto' }));
    await expect(service.executar(10)).rejects.toThrow(BusinessRuleError);
    expect(ticketRepository.atualizar).not.toHaveBeenCalled();
  });
});
