const {
  SlaComumStrategy,
  SlaVipStrategy,
  obterEstrategiaSla
} = require('../../../src/domain/strategies/SlaStrategy');

describe('Strategy de SLA', () => {
  test('plano comum: prioridade normal e prazo de 24h', () => {
    expect(new SlaComumStrategy().calcular()).toEqual({ prioridade: 'normal', prazoHoras: 24 });
  });

  test('plano VIP: prioridade alta e prazo de 4h', () => {
    expect(new SlaVipStrategy().calcular()).toEqual({ prioridade: 'alta', prazoHoras: 4 });
  });

  test('seleciona a estratégia conforme o plano', () => {
    expect(obterEstrategiaSla('vip')).toBeInstanceOf(SlaVipStrategy);
    expect(obterEstrategiaSla('comum')).toBeInstanceOf(SlaComumStrategy);
    expect(obterEstrategiaSla(undefined)).toBeInstanceOf(SlaComumStrategy);
  });
});
