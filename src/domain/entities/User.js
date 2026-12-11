const { ValidationError } = require('../errors/AppError');

const PLANOS = Object.freeze(['comum', 'vip']);
const LIMITE_CHAMADOS_PLANO_COMUM = 2;

/**
 * Entidade de domínio: Cliente solicitante.
 * GRASP - Information Expert: quem conhece o plano sabe quantos chamados pode manter abertos.
 */
class User {
  constructor({ id, nome, email, plano = 'comum' }) {
    if (typeof nome !== 'string' || nome.trim() === '') {
      throw new ValidationError('O nome do cliente é obrigatório.');
    }
    if (typeof email !== 'string' || !email.includes('@')) {
      throw new ValidationError('Informe um e-mail válido.');
    }
    if (!PLANOS.includes(plano)) {
      throw new ValidationError('O plano deve ser "comum" ou "vip".');
    }

    this.id = id;
    this.nome = nome.trim();
    this.email = email.trim().toLowerCase();
    this.plano = plano;
  }

  ehVip() {
    return this.plano === 'vip';
  }

  /** Regra de negócio: plano comum -> no máximo 2 chamados em aberto; VIP -> sem limite. */
  podeAbrirNovoChamado(quantidadeChamadosEmAberto) {
    if (this.ehVip()) return true;
    return quantidadeChamadosEmAberto < LIMITE_CHAMADOS_PLANO_COMUM;
  }

  atualizarDados({ nome, email, plano }) {
    const atualizado = new User({ id: this.id, nome, email, plano });
    this.nome = atualizado.nome;
    this.email = atualizado.email;
    this.plano = atualizado.plano;
  }
}

User.PLANOS = PLANOS;
User.LIMITE_CHAMADOS_PLANO_COMUM = LIMITE_CHAMADOS_PLANO_COMUM;

module.exports = User;
