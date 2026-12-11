const parseId = require('../../utils/parseId');

/**
 * Controller: recebe a requisição HTTP, delega ao caso de uso e devolve a resposta.
 * Não contém regra de negócio. Erros sobem (Express 5 captura promessas rejeitadas)
 * até o errorHandler global.
 */
class UserController {
  constructor({
    criarUsuarioService,
    listarUsuariosService,
    obterUsuarioService,
    atualizarUsuarioService,
    excluirUsuarioService
  }) {
    this.criarUsuarioService = criarUsuarioService;
    this.listarUsuariosService = listarUsuariosService;
    this.obterUsuarioService = obterUsuarioService;
    this.atualizarUsuarioService = atualizarUsuarioService;
    this.excluirUsuarioService = excluirUsuarioService;
  }

  async criar(req, res) {
    const usuario = await this.criarUsuarioService.executar(req.body);
    return res.status(201).json(usuario);
  }

  async listar(req, res) {
    const usuarios = await this.listarUsuariosService.executar();
    return res.status(200).json(usuarios);
  }

  async buscarPorId(req, res) {
    const usuario = await this.obterUsuarioService.executar(parseId(req.params.id));
    return res.status(200).json(usuario);
  }

  async atualizar(req, res) {
    const usuario = await this.atualizarUsuarioService.executar(parseId(req.params.id), req.body);
    return res.status(200).json(usuario);
  }

  async excluir(req, res) {
    const resultado = await this.excluirUsuarioService.executar(parseId(req.params.id));
    return res.status(200).json(resultado);
  }
}

module.exports = UserController;
