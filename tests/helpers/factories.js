const Ticket = require('../../src/domain/entities/Ticket');
const User = require('../../src/domain/entities/User');

function criarUser(sobrescrever = {}) {
  return new User({
    id: 1,
    nome: 'João Silva',
    email: 'joao@email.com',
    plano: 'comum',
    ...sobrescrever
  });
}

function criarTicket(sobrescrever = {}) {
  return new Ticket({
    id: 10,
    titulo: 'Impressora não imprime',
    descricao: 'A impressora do caixa parou de responder.',
    status: 'aberto',
    prioridade: 'normal',
    prazoHoras: 24,
    userId: 1,
    ...sobrescrever
  });
}

/** Repositório de chamados "dublê": todas as operações são jest.fn() (mocks/stubs). */
function criarTicketRepositoryMock() {
  return {
    criar: jest.fn(async (ticket) => ({ ...ticket, id: 99 })),
    listarTodos: jest.fn(),
    buscarPorId: jest.fn(),
    contarChamadosAbertosPorUsuario: jest.fn(),
    atualizar: jest.fn(async (ticket) => ticket),
    excluir: jest.fn()
  };
}

/** Repositório de usuários "dublê". */
function criarUserRepositoryMock() {
  return {
    criar: jest.fn(async (user) => ({ ...user, id: 1 })),
    listarTodos: jest.fn(),
    buscarPorId: jest.fn(),
    buscarPorEmail: jest.fn(),
    atualizar: jest.fn(async (user) => user),
    excluir: jest.fn()
  };
}

module.exports = { criarUser, criarTicket, criarTicketRepositoryMock, criarUserRepositoryMock };
