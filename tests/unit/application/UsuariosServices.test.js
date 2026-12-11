const CriarUsuarioService = require('../../../src/application/services/CriarUsuarioService');
const ListarUsuariosService = require('../../../src/application/services/ListarUsuariosService');
const ObterUsuarioService = require('../../../src/application/services/ObterUsuarioService');
const AtualizarUsuarioService = require('../../../src/application/services/AtualizarUsuarioService');
const ExcluirUsuarioService = require('../../../src/application/services/ExcluirUsuarioService');
const {
  NotFoundError,
  ConflictError,
  BusinessRuleError,
  ValidationError
} = require('../../../src/domain/errors/AppError');
const {
  criarUser,
  criarTicketRepositoryMock,
  criarUserRepositoryMock
} = require('../../helpers/factories');

describe('CriarUsuarioService', () => {
  let userRepository;
  let service;

  beforeEach(() => {
    userRepository = criarUserRepositoryMock();
    service = new CriarUsuarioService(userRepository);
  });

  test('cria cliente quando o e-mail está livre', async () => {
    userRepository.buscarPorEmail.mockResolvedValue(null);

    const resultado = await service.executar({ nome: 'Ana', email: 'ANA@email.com', plano: 'vip' });

    expect(userRepository.buscarPorEmail).toHaveBeenCalledWith('ana@email.com');
    expect(resultado).toMatchObject({ nome: 'Ana', email: 'ana@email.com', plano: 'vip' });
  });

  test('rejeita e-mail já cadastrado com ConflictError', async () => {
    userRepository.buscarPorEmail.mockResolvedValue(criarUser());
    await expect(
      service.executar({ nome: 'Ana', email: 'joao@email.com', plano: 'comum' })
    ).rejects.toThrow(ConflictError);
    expect(userRepository.criar).not.toHaveBeenCalled();
  });

  test('rejeita dados inválidos na entidade', async () => {
    await expect(service.executar({ nome: '', email: 'a@a.com' })).rejects.toThrow(ValidationError);
  });
});

describe('ListarUsuariosService e ObterUsuarioService', () => {
  test('lista todos os clientes', async () => {
    const userRepository = criarUserRepositoryMock();
    userRepository.listarTodos.mockResolvedValue([criarUser()]);
    expect(await new ListarUsuariosService(userRepository).executar()).toHaveLength(1);
  });

  test('obtém cliente por id', async () => {
    const userRepository = criarUserRepositoryMock();
    userRepository.buscarPorId.mockResolvedValue(criarUser());
    expect((await new ObterUsuarioService(userRepository).executar(1)).id).toBe(1);
  });

  test('lança NotFoundError quando o cliente não existe', async () => {
    const userRepository = criarUserRepositoryMock();
    userRepository.buscarPorId.mockResolvedValue(null);
    await expect(new ObterUsuarioService(userRepository).executar(1)).rejects.toThrow(
      NotFoundError
    );
  });
});

describe('AtualizarUsuarioService', () => {
  let userRepository;
  let service;
  const dados = { nome: 'Novo Nome', email: 'novo@email.com', plano: 'vip' };

  beforeEach(() => {
    userRepository = criarUserRepositoryMock();
    service = new AtualizarUsuarioService(userRepository);
  });

  test('atualiza os dados do cliente', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser());
    userRepository.buscarPorEmail.mockResolvedValue(null);

    const resultado = await service.executar(1, dados);

    expect(resultado).toMatchObject(dados);
    expect(userRepository.atualizar).toHaveBeenCalledTimes(1);
  });

  test('permite manter o próprio e-mail', async () => {
    const user = criarUser();
    userRepository.buscarPorId.mockResolvedValue(user);
    userRepository.buscarPorEmail.mockResolvedValue(criarUser({ id: 1 }));

    await expect(service.executar(1, { ...dados, email: 'joao@email.com' })).resolves.toBeDefined();
  });

  test('rejeita e-mail pertencente a outro cliente', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser({ id: 1 }));
    userRepository.buscarPorEmail.mockResolvedValue(criarUser({ id: 2 }));
    await expect(service.executar(1, dados)).rejects.toThrow(ConflictError);
    expect(userRepository.atualizar).not.toHaveBeenCalled();
  });

  test('lança NotFoundError quando o cliente não existe', async () => {
    userRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(1, dados)).rejects.toThrow(NotFoundError);
  });
});

describe('ExcluirUsuarioService', () => {
  let userRepository;
  let ticketRepository;
  let service;

  beforeEach(() => {
    userRepository = criarUserRepositoryMock();
    ticketRepository = criarTicketRepositoryMock();
    service = new ExcluirUsuarioService(userRepository, ticketRepository);
  });

  test('exclui cliente sem chamados em aberto', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser());
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(0);

    const resultado = await service.executar(1);

    expect(userRepository.excluir).toHaveBeenCalledWith(1);
    expect(resultado.mensagem).toMatch(/excluído/);
  });

  test('não exclui cliente com chamados em aberto', async () => {
    userRepository.buscarPorId.mockResolvedValue(criarUser());
    ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(1);
    await expect(service.executar(1)).rejects.toThrow(BusinessRuleError);
    expect(userRepository.excluir).not.toHaveBeenCalled();
  });

  test('lança NotFoundError quando o cliente não existe', async () => {
    userRepository.buscarPorId.mockResolvedValue(null);
    await expect(service.executar(1)).rejects.toThrow(NotFoundError);
  });
});
