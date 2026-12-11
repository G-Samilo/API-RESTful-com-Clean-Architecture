/**
 * Padrão GoF: STRATEGY
 * Cada plano de cliente possui uma estratégia própria para calcular prioridade e prazo (SLA).
 * Novos planos podem ser adicionados criando uma nova estratégia, sem alterar quem as usa
 * (Open/Closed Principle).
 */

// Estratégia concreta: cliente do plano comum
class SlaComumStrategy {
  calcular() {
    return { prioridade: 'normal', prazoHoras: 24 };
  }
}

// Estratégia concreta: cliente do plano VIP
class SlaVipStrategy {
  calcular() {
    return { prioridade: 'alta', prazoHoras: 4 };
  }
}

// Seleciona a estratégia adequada ao plano (Simple Factory auxiliar ao Strategy)
function obterEstrategiaSla(plano) {
  if (plano === 'vip') {
    return new SlaVipStrategy();
  }
  return new SlaComumStrategy();
}

module.exports = { SlaComumStrategy, SlaVipStrategy, obterEstrategiaSla };
