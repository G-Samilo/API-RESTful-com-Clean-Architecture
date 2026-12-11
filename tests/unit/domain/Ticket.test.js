const Ticket = require('../../../src/domain/entities/Ticket');
const { ValidationError, BusinessRuleError } = require('../../../src/domain/errors/AppError');
const { criarTicket } = require('../../helpers/factories');

describe('Entidade Ticket', () => {
  describe('criação', () => {
    test('cria chamado válido com status "aberto" por padrão', () => {
      const ticket = new Ticket({ titulo: ' T ', descricao: ' D ', prazoHoras: 4, userId: 1 });
      expect(ticket.status).toBe('aberto');
      expect(ticket.prioridade).toBe('normal');
      expect(ticket.titulo).toBe('T');
      expect(ticket.descricao).toBe('D');
    });

    test.each([
      ['título vazio', { titulo: '  ' }],
      ['título ausente', { titulo: undefined }],
      ['descrição vazia', { descricao: '' }],
      ['userId ausente', { userId: undefined }],
      ['status inválido', { status: 'qualquer' }],
      ['prioridade inválida', { prioridade: 'urgente' }],
      ['prazo inválido', { prazoHoras: 0 }],
      ['prazo não inteiro', { prazoHoras: 1.5 }]
    ])('rejeita %s', (_nome, sobrescrever) => {
      expect(() => criarTicket(sobrescrever)).toThrow(ValidationError);
    });
  });

  describe('fluxo de status', () => {
    test('aberto -> em_atendimento -> resolvido', () => {
      const ticket = criarTicket();
      ticket.iniciarAtendimento();
      expect(ticket.status).toBe('em_atendimento');
      ticket.resolver();
      expect(ticket.status).toBe('resolvido');
    });

    test('não inicia chamado que não está aberto', () => {
      expect(() => criarTicket({ status: 'em_atendimento' }).iniciarAtendimento()).toThrow(
        BusinessRuleError
      );
    });

    test('não resolve chamado que não está em atendimento', () => {
      expect(() => criarTicket({ status: 'aberto' }).resolver()).toThrow(BusinessRuleError);
      expect(() => criarTicket({ status: 'resolvido' }).resolver()).toThrow(BusinessRuleError);
    });

    test('reabre apenas chamado resolvido', () => {
      const ticket = criarTicket({ status: 'resolvido' });
      ticket.reabrir();
      expect(ticket.status).toBe('aberto');
      expect(() => criarTicket({ status: 'aberto' }).reabrir()).toThrow(BusinessRuleError);
    });

    test('estaEmAberto considera aberto e em_atendimento', () => {
      expect(criarTicket({ status: 'aberto' }).estaEmAberto()).toBe(true);
      expect(criarTicket({ status: 'em_atendimento' }).estaEmAberto()).toBe(true);
      expect(criarTicket({ status: 'resolvido' }).estaEmAberto()).toBe(false);
    });
  });

  describe('edição e exclusão', () => {
    test('edita título e descrição', () => {
      const ticket = criarTicket();
      ticket.editar({ titulo: 'Novo', descricao: 'Nova descrição' });
      expect(ticket.titulo).toBe('Novo');
      expect(ticket.descricao).toBe('Nova descrição');
    });

    test('não edita chamado resolvido', () => {
      expect(() =>
        criarTicket({ status: 'resolvido' }).editar({ titulo: 'a', descricao: 'b' })
      ).toThrow(BusinessRuleError);
    });

    test('rejeita edição com campos vazios', () => {
      expect(() => criarTicket().editar({ titulo: '', descricao: 'b' })).toThrow(ValidationError);
      expect(() => criarTicket().editar({ titulo: 'a', descricao: '' })).toThrow(ValidationError);
    });

    test('não permite excluir chamado em atendimento', () => {
      expect(() => criarTicket({ status: 'em_atendimento' }).garantirPodeSerExcluido()).toThrow(
        BusinessRuleError
      );
      expect(() => criarTicket({ status: 'aberto' }).garantirPodeSerExcluido()).not.toThrow();
      expect(() => criarTicket({ status: 'resolvido' }).garantirPodeSerExcluido()).not.toThrow();
    });
  });
});
