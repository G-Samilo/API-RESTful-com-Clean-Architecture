const AtualizarChamadoService = require('../../../src/application/services/AtualizarChamadoService');
const ExcluirChamadoService = require('../../../src/application/services/ExcluirChamadoService');
const ListarChamadosService = require('../../../src/application/services/ListarChamadosService');
const ObterChamadoService = require('../../../src/application/services/ObterChamadoService');
const { NotFoundError, BusinessRuleError } = require('../../../src/domain/errors/AppError');
const { criarTicket, criarTicketRepositoryMock } = require('../../helpers/factories');

describe('AtualizarChamadoService', () => {
  let ticketRepository;
  let service;

  beforeEach(() => {
    ticketRepository = criarTicketRepositoryMock();
    service = new AtualizarChamadoService(ticketRepository);
  });

  test('atualiza título e descrição e persiste', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket());

    const resultado = await service.executar(10, { titulo: 'Novo título', descricao: 'Nova desc' });

    expect(resultado).toMatchObject({ titulo: 'Novo título', descricao: 'Nova desc' });
    expect(ticketRepository.atualizar).toHaveBeenCalledTimes(1);
  });

  test('lança NotFoundError quando o chamado não existe', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(10, { titulo: 'a', descricao: 'b' })).rejects.toThrow(
      NotFoundError
    );
  });

  test('não edita chamado resolvido', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'resolvido' }));
    await expect(service.executar(10, { titulo: 'a', descricao: 'b' })).rejects.toThrow(
      BusinessRuleError
    );
    expect(ticketRepository.atualizar).not.toHaveBeenCalled();
  });
});

describe('ExcluirChamadoService', () => {
  let ticketRepository;
  let service;

  beforeEach(() => {
    ticketRepository = criarTicketRepositoryMock();
    service = new ExcluirChamadoService(ticketRepository);
  });

  test('exclui chamado aberto', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'aberto' }));

    const resultado = await service.executar(10);

    expect(ticketRepository.excluir).toHaveBeenCalledWith(10);
    expect(resultado.mensagem).toMatch(/excluído/);
  });

  test('não exclui chamado em atendimento', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'em_atendimento' }));
    await expect(service.executar(10)).rejects.toThrow(BusinessRuleError);
    expect(ticketRepository.excluir).not.toHaveBeenCalled();
  });

  test('lança NotFoundError quando o chamado não existe', async () => {
    ticketRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(10)).rejects.toThrow(NotFoundError);
  });
});

describe('ListarChamadosService', () => {
  test('repassa os filtros ao repositório', async () => {
    const ticketRepository = criarTicketRepositoryMock();
    ticketRepository.listarTodos.mockResolvedValue([criarTicket()]);
    const service = new ListarChamadosService(ticketRepository);

    const resultado = await service.executar({ status: 'aberto' });

    expect(ticketRepository.listarTodos).toHaveBeenCalledWith({ status: 'aberto' });
    expect(resultado).toHaveLength(1);
  });

  test('usa filtros vazios por padrão', async () => {
    const ticketRepository = criarTicketRepositoryMock();
    ticketRepository.listarTodos.mockResolvedValue([]);
    await new ListarChamadosService(ticketRepository).executar();
    expect(ticketRepository.listarTodos).toHaveBeenCalledWith({});
  });
});

describe('ObterChamadoService', () => {
  test('retorna o chamado encontrado', async () => {
    const ticketRepository = criarTicketRepositoryMock();
    ticketRepository.buscarPorId.mockResolvedValue(criarTicket());
    const resultado = await new ObterChamadoService(ticketRepository).executar(10);
    expect(resultado.id).toBe(10);
  });

  test('lança NotFoundError quando não existe', async () => {
    const ticketRepository = criarTicketRepositoryMock();
    ticketRepository.buscarPorId.mockResolvedValue(null);
    await expect(new ObterChamadoService(ticketRepository).executar(10)).rejects.toThrow(
      NotFoundError
    );
  });
});
