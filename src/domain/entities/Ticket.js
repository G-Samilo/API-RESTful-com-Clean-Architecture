class Ticket {
  constructor({ id, titulo, descricao, status = 'aberto', prioridade = 'normal', prazoHoras, userId }) {
    if (!titulo || titulo.trim() === '') {
      throw new Error('O título do chamado é obrigatório.');
    }
    if (!descricao || descricao.trim() === '') {
      throw new Error('A descrição do chamado é obrigatória.');
    }
    if (!userId) {
      throw new Error('Todo chamado precisa estar vinculado a um cliente (userId).');
    }

    this.id = id;
    this.titulo = titulo;
    this.descricao = descricao;
    this.status = status;
    this.prioridade = prioridade;
    this.prazoHoras = prazoHoras;
    this.userId = userId;
  }

  iniciarAtendimento() {
    if (this.status !== 'aberto') {
      throw new Error('Apenas chamados com status "aberto" podem ser iniciados.');
    }
    this.status = 'em_atendimento';
  }

  resolver() {
    if (this.status === 'resolvido') {
      throw new Error('Este chamado já está resolvido.');
    }
    this.status = 'resolvido';
  }
}

module.exports = Ticket;