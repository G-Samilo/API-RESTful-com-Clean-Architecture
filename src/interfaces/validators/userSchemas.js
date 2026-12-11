const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce
    .number({ error: 'O parâmetro "id" deve ser um número.' })
    .int({ error: 'O parâmetro "id" deve ser um inteiro.' })
    .positive({ error: 'O parâmetro "id" deve ser positivo.' })
});

const usuarioBodySchema = z.object(
  {
    nome: z
      .string({ error: 'O campo "nome" é obrigatório e deve ser um texto.' })
      .trim()
      .min(1, { error: 'O campo "nome" é obrigatório.' }),
    email: z
      .string({ error: 'O campo "email" é obrigatório e deve ser um texto.' })
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: 'Informe um "email" válido.' })),
    plano: z
      .enum(['comum', 'vip'], { error: 'O campo "plano" deve ser "comum" ou "vip".' })
      .default('comum')
  },
  { error: 'O corpo da requisição deve ser um JSON válido.' }
);

module.exports = { idParamSchema, usuarioBodySchema };
