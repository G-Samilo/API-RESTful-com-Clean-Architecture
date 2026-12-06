function validarUsuario(req, res, next) {
  const { nome, email, plano } = req.body;

  if (!nome || typeof nome !== 'string' || nome.trim() === '') {
    return res.status(400).json({ erro: 'O campo "nome" é obrigatório.' });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ erro: 'Informe um "email" válido.' });
  }
  if (plano && !['comum', 'vip'].includes(plano)) {
    return res.status(400).json({ erro: 'O campo "plano" deve ser "comum" ou "vip".' });
  }

  next();
}

function validarChamado(req, res, next) {
  const { titulo, descricao, userId } = req.body;

  if (!titulo || typeof titulo !== 'string' || titulo.trim() === '') {
    return res.status(400).json({ erro: 'O campo "titulo" é obrigatório.' });
  }
  if (!descricao || typeof descricao !== 'string' || descricao.trim() === '') {
    return res.status(400).json({ erro: 'O campo "descricao" é obrigatório.' });
  }
  if (!userId || isNaN(Number(userId))) {
    return res.status(400).json({ erro: 'O campo "userId" deve ser um número válido.' });
  }

  next();
}

module.exports = {
  validarUsuario,
  validarChamado
};