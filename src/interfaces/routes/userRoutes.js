const express = require('express');
const validate = require('../middlewares/validate');
const { idParamSchema, usuarioBodySchema } = require('../validators/userSchemas');

/**
 * Rotas de Clientes (Usuários).
 * Os comentários "#swagger.*" alimentam a geração do swagger-output.json (swagger-autogen).
 */
function userRoutes(userController) {
  const router = express.Router();

  router.post('/usuarios', validate(usuarioBodySchema), (req, res) => {
    // #swagger.tags = ['Usuários']
    // #swagger.summary = 'Cadastrar cliente'
    // #swagger.description = 'Cria um cliente. O plano padrão é "comum". O e-mail deve ser único.'
    /* #swagger.requestBody = {
         required: true,
         content: { 'application/json': {
           schema: { $ref: '#/components/schemas/UsuarioInput' },
           example: { nome: 'João Silva', email: 'joao@email.com', plano: 'comum' }
         } }
    } */
    /* #swagger.responses[201] = {
         description: 'Cliente criado com sucesso.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Dados de entrada inválidos.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[409] = {
         description: 'Já existe cliente com este e-mail.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return userController.criar(req, res);
  });

  router.get('/usuarios', (req, res) => {
    // #swagger.tags = ['Usuários']
    // #swagger.summary = 'Listar clientes'
    // #swagger.description = 'Retorna todos os clientes cadastrados.'
    /* #swagger.responses[200] = {
         description: 'Lista de clientes.',
         content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Usuario' } } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return userController.listar(req, res);
  });

  router.get('/usuarios/:id', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Usuários']
    // #swagger.summary = 'Buscar cliente por id'
    // #swagger.description = 'Retorna um cliente pelo seu identificador.'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do cliente', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Cliente encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Cliente não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return userController.buscarPorId(req, res);
  });

  router.put(
    '/usuarios/:id',
    validate(idParamSchema, 'params'),
    validate(usuarioBodySchema),
    (req, res) => {
      // #swagger.tags = ['Usuários']
      // #swagger.summary = 'Atualizar cliente'
      // #swagger.description = 'Atualiza nome, e-mail e plano de um cliente.'
      // #swagger.parameters['id'] = { in: 'path', description: 'Id do cliente', required: true, schema: { type: 'integer', example: 1 } }
      /* #swagger.requestBody = {
         required: true,
         content: { 'application/json': {
           schema: { $ref: '#/components/schemas/UsuarioInput' },
           example: { nome: 'João Silva', email: 'joao.novo@email.com', plano: 'vip' }
         } }
    } */
      /* #swagger.responses[200] = {
         description: 'Cliente atualizado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } }
    } */
      /* #swagger.responses[400] = {
         description: 'Dados de entrada inválidos.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      /* #swagger.responses[404] = {
         description: 'Cliente não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      /* #swagger.responses[409] = {
         description: 'Já existe outro cliente com este e-mail.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
      return userController.atualizar(req, res);
    }
  );

  router.delete('/usuarios/:id', validate(idParamSchema, 'params'), (req, res) => {
    // #swagger.tags = ['Usuários']
    // #swagger.summary = 'Excluir cliente'
    // #swagger.description = 'Remove um cliente. Não é permitido se ele possuir chamados em aberto.'
    // #swagger.parameters['id'] = { in: 'path', description: 'Id do cliente', required: true, schema: { type: 'integer', example: 1 } }
    /* #swagger.responses[200] = {
         description: 'Cliente excluído.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Mensagem' } } }
    } */
    /* #swagger.responses[400] = {
         description: 'Id inválido.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[404] = {
         description: 'Cliente não encontrado.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[422] = {
         description: 'Cliente possui chamados em aberto.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    /* #swagger.responses[500] = {
         description: 'Erro interno do servidor.',
         content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } }
    } */
    return userController.excluir(req, res);
  });

  return router;
}

module.exports = userRoutes;
