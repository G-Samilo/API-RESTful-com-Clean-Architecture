const express = require('express');
const validate = require('../middlewares/validate');
const { idParamSchema } = require('../validators/userSchemas');
const {
  criarChamadoSchema,
  atualizarChamadoSchema,
  listarChamadosQuerySchema
} = require('../validators/ticketSchemas');

/**
 * Rotas de Chamados de suporte.
 * Os comentários "#swagger.*" alimentam a geração do swagger-output.json (swagger-autogen).
 */
function ticketRoutes(ticketController) {
  const router = express.Router();

  router.post('/chamados', validate(criarChamadoSchema), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Abrir chamado'
    // #swagger.description = 'Cria um chamado para um cliente. Prioridade e prazo (SLA) são calculados pelo plano: VIP = alta/4h, comum = normal/24h. Cliente comum pode ter no máximo 2 chamados em aberto.'
    /* #swagger.requestBody = {
         required: true,
         content: { 'application/json': {
           schema: { $ref: '#/components/schemas/ChamadoCriarInput' },
           example: { titulo: 'Impressora não imprime', descricao: 'A impressora do caixa parou de responder.', userId: 1 }
         } }
    } */
    /* #swagger.responses[201] = {
         description: 'Chamado criado com sucesso.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Chamado' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Dados de entrada inválidos.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Cliente não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[422] = {
         description: 'Limite de 2 chamados em aberto do plano comum atingido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.criar(req, res);
  });

  router.get('/chamados', validate(listarChamadosQuerySchema, 'query'), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Listar chamados'
    // #swagger.description = 'Retorna os chamados, com filtros opcionais por status e por cliente.'
    // #swagger.parameters['status'] = { in: 'query', description: 'Filtra pelo status do chamado', required: false, schema: { type: 'string', enum: ['aberto', 'em_atendimento', 'resolvido'] } }
    // #swagger.parameters['userId'] = { in: 'query', description: 'Filtra pelo id do cliente', required: false, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Lista de chamados.',
         content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Chamado' } } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Filtro inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.listar(req, res);
  });

  router.get('/chamados/:id', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Buscar chamado por id'
    // #swagger.description = 'Retorna um chamado pelo seu identificador.'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do chamado', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Chamado encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Chamado' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Chamado não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.buscarPorId(req, res);
  });

  router.put(
    '/chamados/:id',
    validate(idParamSchema, 'params'),
    validate(atualizarChamadoSchema),
    (req, res) => {
      // #swagger.tags = ['Chamados']
      // #swagger.summary = 'Atualizar chamado'
      // #swagger.description = 'Atualiza título e descrição. Não é permitido editar chamado resolvido.'
      // #swagger.parameters['id'] = { in: 'path', description: 'Id do chamado', required: true, schema: { type: 'integer', example: 1 } }
      /* #swagger.requestBody = {
         required: true,
         content: { 'application/json': {
           schema: { $ref: '#/components/schemas/ChamadoAtualizarInput' },
           example: { titulo: 'Impressora sem toner', descricao: 'Aparece aviso de toner vazio.' }
         } }
    } */
      /* #swagger.responses[200] = {
         description: 'Chamado atualizado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Chamado' } } }
    } */
      /* #swagger.responses[400] = {
         description: 'Dados de entrada inválidos.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      /* #swagger.responses[404] = {
         description: 'Chamado não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      /* #swagger.responses[422] = {
         description: 'Chamado já resolvido não pode ser editado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      return ticketController.atualizar(req, res);
    }
  );

  router.patch('/chamados/:id/iniciar', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Iniciar atendimento'
    // #swagger.description = 'Muda o status de "aberto" para "em_atendimento".'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do chamado', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Atendimento iniciado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Chamado' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Chamado não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[422] = {
         description: 'Apenas chamados abertos podem ser iniciados.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.iniciarAtendimento(req, res);
  });

  router.patch('/chamados/:id/resolver', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Resolver chamado'
    // #swagger.description = 'Muda o status de "em_atendimento" para "resolvido".'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do chamado', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Chamado resolvido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Chamado' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Chamado não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[422] = {
         description: 'Apenas chamados em atendimento podem ser resolvidos.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.resolver(req, res);
  });

  router.patch('/chamados/:id/reabrir', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Reabrir chamado'
    // #swagger.description = 'Muda o status de "resolvido" para "aberto", respeitando o limite de 2 chamados em aberto do plano comum.'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do chamado', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Chamado reaberto.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Chamado' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Chamado não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[422] = {
         description: 'Chamado não está resolvido ou limite do plano comum atingido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.reabrir(req, res);
  });

  router.delete('/chamados/:id', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Chamados']
    // #swagger.summary = 'Excluir chamado'
    // #swagger.description = 'Remove um chamado. Não é permitido excluir chamado em atendimento.'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do chamado', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Chamado excluído.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Chamado não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[422] = {
         description: 'Chamado em atendimento não pode ser excluído.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return ticketController.excluir(req, res);
  });

  return router;
}

module.exports = ticketRoutes;
