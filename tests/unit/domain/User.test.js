const User = require('../../../src/domain/entities/User');
const { ValidationError } = require('../../../src/domain/errors/AppError');
const { criarUser } = require('../../helpers/factories');

describe('Entidade User', () => {
  test('cria cliente normalizando nome e e-mail e plano padrão "comum"', () => {
    const user = new User({ nome: '  Ana ', email: ' ANA@Email.com ' });
    expect(user.nome).toBe('Ana');
    expect(user.email).toBe('ana@email.com');
    expect(user.plano).toBe('comum');
  });

  test.each([
    ['nome vazio', { nome: '' }],
    ['e-mail inválido', { email: 'sem-arroba' }],
    ['plano inválido', { plano: 'gold' }]
  ])('rejeita %s', (_nome, sobrescrever) => {
    expect(() => criarUser(sobrescrever)).toThrow(ValidationError);
  });

  test('plano comum pode abrir chamado apenas com menos de 2 em aberto', () => {
    const comum = criarUser({ plano: 'comum' });
    expect(comum.podeAbrirNovoChamado(0)).toBe(true);
    expect(comum.podeAbrirNovoChamado(1)).toBe(true);
    expect(comum.podeAbrirNovoChamado(2)).toBe(false);
  });

  test('plano VIP não possui limite de chamados', () => {
    const vip = criarUser({ plano: 'vip' });
    expect(vip.ehVip()).toBe(true);
    expect(vip.podeAbrirNovoChamado(50)).toBe(true);
  });

  test('atualizarDados altera os campos validando-os', () => {
    const user = criarUser();
    user.atualizarDados({ nome: 'Novo', email: 'novo@email.com', plano: 'vip' });
    expect(user).toMatchObject({ id: 1, nome: 'Novo', email: 'novo@email.com', plano: 'vip' });
    expect(() => user.atualizarDados({ nome: '', email: 'a@a.com', plano: 'vip' })).toThrow(
      ValidationError
    );
  });
});
