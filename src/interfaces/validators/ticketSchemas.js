const { z } = require('zod');

const texto = (campo) =>
  z
    .string({ error: `O campo "${campo}" é obrigatório e deve ser um texto.` })
    .trim()
    .min(1, { error: `O campo "${campo}" é obrigatório.` });

const criarChamadoSchema = z.object(
  {
    titulo: texto('titulo').max(150, {
      error: 'O campo "titulo" aceita no máximo 150 caracteres.'
    }),
    descricao: texto('descricao'),
    userId: z.coerce
      .number({ error: 'O campo "userId" deve ser um número válido.' })
      .int({ error: 'O campo "userId" deve ser um inteiro.' })
      .positive({ error: 'O campo "userId" deve ser positivo.' })
  },
  { error: 'O corpo da requisição deve ser um JSON válido.' }
);

const atualizarChamadoSchema = z.object(
  {
    titulo: texto('titulo').max(150, {
      error: 'O campo "titulo" aceita no máximo 150 caracteres.'
    }),
    descricao: texto('descricao')
  },
  { error: 'O corpo da requisição deve ser um JSON válido.' }
);

const listarChamadosQuerySchema = z.object({
  status: z
    .enum(['aberto', 'em_atendimento', 'resolvido'], {
      error: 'O filtro "status" deve ser "aberto", "em_atendimento" ou "resolvido".'
    })
    .optional(),
  userId: z.coerce
    .number({ error: 'O filtro "userId" deve ser um número.' })
    .int({ error: 'O filtro "userId" deve ser um inteiro.' })
    .positive({ error: 'O filtro "userId" deve ser positivo.' })
    .optional()
});

module.exports = { criarChamadoSchema, atualizarChamadoSchema, listarChamadosQuerySchema };
