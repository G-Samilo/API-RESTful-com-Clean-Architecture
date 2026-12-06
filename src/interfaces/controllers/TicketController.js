const TicketRepository = require('../../infrastructure/repositories/TicketRepository');
const UserRepository = require('../../infrastructure/repositories/UserRepository');

const CriarChamadoService = require('../../application/services/CriarChamadoService');
const ListarChamadosService = require('../../application/services/ListarChamadosService');
const IniciarAtendimentoService = require('../../application/services/IniciarAtendimentoService');
const ResolverChamadoService = require('../../application/services/ResolverChamadoService');
const AtualizarChamadoService = require('../../application/services/AtualizarChamadoService');
const ExcluirChamadoService = require('../../application/services/ExcluirChamadoService');

class TicketController {
  constructor() {
    const ticketRepository = new TicketRepository();
    const userRepository = new UserRepository();

    this.criarChamadoService = new CriarChamadoService(ticketRepository, userRepository);
    this.listarChamadosService = new ListarChamadosService(ticketRepository);
    this.iniciarAtendimentoService = new IniciarAtendimentoService(ticketRepository);
    this.resolverChamadoService = new ResolverChamadoService(ticketRepository);
    this.atualizarChamadoService = new AtualizarChamadoService(ticketRepository);
    this.excluirChamadoService = new ExcluirChamadoService(ticketRepository);
  }

  async criar(req, res) {
    try {
      const { titulo, descricao, userId } = req.body;
      const chamado = await this.criarChamadoService.executar({ titulo, descricao, userId });
      return res.status(201).json(chamado);
    } catch (error) {
      return res.status(400).json({ erro: error.message });
    }
  }

  async listar(req, res) {
    try {
      const chamados = await this.listarChamadosService.executar();
      return res.status(200).json(chamados);
    } catch (error) {
      return res.status(500).json({ erro: error.message });
    }
  }

  async iniciarAtendimento(req, res) {
    try {
      const { id } = req.params;
      const chamado = await this.iniciarAtendimentoService.executar(id);
      return res.status(200).json(chamado);
    } catch (error) {
      return res.status(400).json({ erro: error.message });
    }
  }

  async resolver(req, res) {
    try {
      const { id } = req.params;
      const chamado = await this.resolverChamadoService.executar(id);
      return res.status(200).json(chamado);
    } catch (error) {
      return res.status(400).json({ erro: error.message });
    }
  }

  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const { titulo, descricao } = req.body;
      const chamado = await this.atualizarChamadoService.executar(id, { titulo, descricao });
      return res.status(200).json(chamado);
    } catch (error) {
      return res.status(400).json({ erro: error.message });
    }
  }

  async excluir(req, res) {
    try {
      const { id } = req.params;
      const resultado = await this.excluirChamadoService.executar(id);
      return res.status(200).json(resultado);
    } catch (error) {
      return res.status(400).json({ erro: error.message });
    }
  }
}

module.exports = new TicketController();