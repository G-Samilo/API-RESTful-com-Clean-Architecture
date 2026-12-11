const parseId = require('../../utils/parseId');

/**
 * GRASP - Controller: ponto de entrada das requisições HTTP do contexto de chamados.
 * Todas as dependências (use cases) são injetadas pelo construtor (SOLID - DIP).
 */
class TicketController {
  constructor({
    criarChamadoService,
    listarChamadosService,
    obterChamadoService,
    atualizarChamadoService,
    iniciarAtendimentoService,
    resolverChamadoService,
    reabrirChamadoService,
    excluirChamadoService
  }) {
    this.criarChamadoService = criarChamadoService;
    this.listarChamadosService = listarChamadosService;
    this.obterChamadoService = obterChamadoService;
    this.atualizarChamadoService = atualizarChamadoService;
    this.iniciarAtendimentoService = iniciarAtendimentoService;
    this.resolverChamadoService = resolverChamadoService;
    this.reabrirChamadoService = reabrirChamadoService;
    this.excluirChamadoService = excluirChamadoService;
  }

  async criar(req, res) {
    const { titulo, descricao, userId } = req.body;
    const chamado = await this.criarChamadoService.executar({ titulo, descricao, userId });
    return res.status(201).json(chamado);
  }

  async listar(req, res) {
    const { status, userId } = req.query;
    const filtros = {};
    if (status) filtros.status = status;
    if (userId) filtros.userId = Number(userId);
    const chamados = await this.listarChamadosService.executar(filtros);
    return res.status(200).json(chamados);
  }

  async buscarPorId(req, res) {
    const chamado = await this.obterChamadoService.executar(parseId(req.params.id));
    return res.status(200).json(chamado);
  }

  async atualizar(req, res) {
    const { titulo, descricao } = req.body;
    const chamado = await this.atualizarChamadoService.executar(parseId(req.params.id), {
      titulo,
      descricao
    });
    return res.status(200).json(chamado);
  }

  async iniciarAtendimento(req, res) {
    const chamado = await this.iniciarAtendimentoService.executar(parseId(req.params.id));
    return res.status(200).json(chamado);
  }

  async resolver(req, res) {
    const chamado = await this.resolverChamadoService.executar(parseId(req.params.id));
    return res.status(200).json(chamado);
  }

  async reabrir(req, res) {
    const chamado = await this.reabrirChamadoService.executar(parseId(req.params.id));
    return res.status(200).json(chamado);
  }

  async excluir(req, res) {
    const resultado = await this.excluirChamadoService.executar(parseId(req.params.id));
    return res.status(200).json(resultado);
  }
}

module.exports = TicketController;
