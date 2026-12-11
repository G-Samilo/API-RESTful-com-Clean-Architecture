const TicketRepository = require('./infrastructure/repositories/TicketRepository');
const UserRepository = require('./infrastructure/repositories/UserRepository');

const CriarChamadoService = require('./application/services/CriarChamadoService');
const ListarChamadosService = require('./application/services/ListarChamadosService');
const ObterChamadoService = require('./application/services/ObterChamadoService');
const AtualizarChamadoService = require('./application/services/AtualizarChamadoService');
const IniciarAtendimentoService = require('./application/services/IniciarAtendimentoService');
const ResolverChamadoService = require('./application/services/ResolverChamadoService');
const ReabrirChamadoService = require('./application/services/ReabrirChamadoService');
const ExcluirChamadoService = require('./application/services/ExcluirChamadoService');

const CriarUsuarioService = require('./application/services/CriarUsuarioService');
const ListarUsuariosService = require('./application/services/ListarUsuariosService');
const ObterUsuarioService = require('./application/services/ObterUsuarioService');
const AtualizarUsuarioService = require('./application/services/AtualizarUsuarioService');
const ExcluirUsuarioService = require('./application/services/ExcluirUsuarioService');

const TicketController = require('./interfaces/controllers/TicketController');
const UserController = require('./interfaces/controllers/UserController');

/**
 * Composition Root: único lugar que conhece as implementações concretas.
 * Monta repositórios -> use cases -> controllers, aplicando Injeção de Dependências (SOLID - DIP).
 */
function criarContainer() {
  const ticketRepository = new TicketRepository();
  const userRepository = new UserRepository();

  const ticketController = new TicketController({
    criarChamadoService: new CriarChamadoService(ticketRepository, userRepository),
    listarChamadosService: new ListarChamadosService(ticketRepository),
    obterChamadoService: new ObterChamadoService(ticketRepository),
    atualizarChamadoService: new AtualizarChamadoService(ticketRepository),
    iniciarAtendimentoService: new IniciarAtendimentoService(ticketRepository),
    resolverChamadoService: new ResolverChamadoService(ticketRepository),
    reabrirChamadoService: new ReabrirChamadoService(ticketRepository, userRepository),
    excluirChamadoService: new ExcluirChamadoService(ticketRepository)
  });

  const userController = new UserController({
    criarUsuarioService: new CriarUsuarioService(userRepository),
    listarUsuariosService: new ListarUsuariosService(userRepository),
    obterUsuarioService: new ObterUsuarioService(userRepository),
    atualizarUsuarioService: new AtualizarUsuarioService(userRepository),
    excluirUsuarioService: new ExcluirUsuarioService(userRepository, ticketRepository)
  });

  return { ticketController, userController };
}

module.exports = { criarContainer };
