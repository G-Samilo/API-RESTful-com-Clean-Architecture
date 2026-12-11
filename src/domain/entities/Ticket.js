const { ValidationError, BusinessRuleError } = require('../errors/AppError');

const STATUS = Object.freeze({
  ABERTO: 'aberto',
  EM_ATENDIMENTO: 'em_atendimento',
  RESOLVIDO: 'resolvido'
});
const PRIORIDADES = Object.freeze(['normal', 'alta']);

/**
 * Entidade de domínio: Chamado de suporte.
 * GRASP - Information Expert: o próprio chamado conhece e protege suas regras de transição de status.
 *
 * Fluxo: aberto -> em_atendimento -> resolvido  (e resolvido -> aberto via reabertura)
 */
class Ticket {
  constructor({
    id,
    titulo,
    descricao,
    status = STATUS.ABERTO,
    prioridade = 'normal',
    prazoHoras,
    userId
  }) {
    if (typeof titulo !== 'string' || titulo.trim() === '') {
      throw new ValidationError('O título do chamado é obrigatório.');
    }
    if (typeof descricao !== 'string' || descricao.trim() === '') {
      throw new ValidationError('A descrição do chamado é obrigatória.');
    }
    if (!userId) {
      throw new ValidationError('Todo chamado precisa estar vinculado a um cliente (userId).');
    }
    if (!Object.values(STATUS).includes(status)) {
      throw new ValidationError('Status de chamado inválido.');
    }
    if (!PRIORIDADES.includes(prioridade)) {
      throw new ValidationError('Prioridade de chamado inválida.');
    }
    if (!Number.isInteger(prazoHoras) || prazoHoras <= 0) {
      throw new ValidationError('O prazo (em horas) deve ser um inteiro positivo.');
    }

    this.id = id;
    this.titulo = titulo.trim();
    this.descricao = descricao.trim();
    this.status = status;
    this.prioridade = prioridade;
    this.prazoHoras = prazoHoras;
    this.userId = userId;
  }

  estaEmAberto() {
    return this.status === STATUS.ABERTO || this.status === STATUS.EM_ATENDIMENTO;
  }

  iniciarAtendimento() {
    if (this.status !== STATUS.ABERTO) {
      throw new BusinessRuleError('Apenas chamados com status "aberto" podem ser iniciados.');
    }
    this.status = STATUS.EM_ATENDIMENTO;
  }

  resolver() {
    if (this.status !== STATUS.EM_ATENDIMENTO) {
      throw new BusinessRuleError('Apenas chamados "em_atendimento" podem ser resolvidos.');
    }
    this.status = STATUS.RESOLVIDO;
  }

  reabrir() {
    if (this.status !== STATUS.RESOLVIDO) {
      throw new BusinessRuleError('Apenas chamados "resolvido" podem ser reabertos.');
    }
    this.status = STATUS.ABERTO;
  }

  editar({ titulo, descricao }) {
    if (this.status === STATUS.RESOLVIDO) {
      throw new BusinessRuleError('Não é possível editar um chamado que já foi resolvido.');
    }
    if (typeof titulo !== 'string' || titulo.trim() === '') {
      throw new ValidationError('O título do chamado é obrigatório.');
    }
    if (typeof descricao !== 'string' || descricao.trim() === '') {
      throw new ValidationError('A descrição do chamado é obrigatória.');
    }
    this.titulo = titulo.trim();
    this.descricao = descricao.trim();
  }

  garantirPodeSerExcluido() {
    if (this.status === STATUS.EM_ATENDIMENTO) {
      throw new BusinessRuleError('Não é possível excluir um chamado que está em atendimento.');
    }
  }
}

Ticket.STATUS = STATUS;
Ticket.PRIORIDADES = PRIORIDADES;

module.exports = Ticket;
