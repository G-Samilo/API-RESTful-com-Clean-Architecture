/** Converte o parâmetro de rota (string já validada pelo Zod) em número. */
function parseId(valor) {
  return Number(valor);
}

module.exports = parseId;
