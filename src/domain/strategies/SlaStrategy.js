// Estratégia para Cliente Comum
class SlaComumStrategy {
  calcular() {
    return {
      prioridade: 'normal',
      prazoHoras: 24 // 24 horas para resolver
    };
  }
}

// Estratégia para Cliente VIP
class SlaVipStrategy {
  calcular() {
    return {
      prioridade: 'alta',
      prazoHoras: 4 // 4 horas para resolver
    };
  }
}

// Função auxiliar que escolhe qual estratégia usar com base no plano do usuário
function obterEstrategiaSla(planoUsuario) {
  if (planoUsuario === 'vip') {
    return new SlaVipStrategy();
  }
  return new SlaComumStrategy();
}

module.exports = {
  SlaComumStrategy,
  SlaVipStrategy,
  obterEstrategiaSla
};