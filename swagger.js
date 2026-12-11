const fs = require('fs');
const path = require('path');
const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0', language: 'pt-BR' });

const doc = {
  info: {
    title: 'API de Suporte Técnico (Helpdesk)',
    description:
      'API RESTful com Clean Architecture, SOLID, DDD e padrões GoF (Singleton e Strategy). ' +
      'Gerencia clientes (planos comum/VIP) e seus chamados de suporte, com cálculo automático de SLA.',
    version: '1.0.0'
  },
  servers: [{ url: 'http://localhost:3000', description: 'Servidor local' }],
  tags: [
    { name: 'Usuários', description: 'Cadastro e manutenção de clientes' },
    { name: 'Chamados', description: 'Abertura, acompanhamento e fluxo de status dos chamados' }
  ],
  components: {
    schemas: {
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'João Silva' },
          email: { type: 'string', example: 'joao@email.com' },
          plano: { type: 'string', enum: ['comum', 'vip'], example: 'comum' }
        }
      },
      UsuarioInput: {
        type: 'object',
        required: ['nome', 'email'],
        properties: {
          nome: { type: 'string', example: 'João Silva' },
          email: { type: 'string', example: 'joao@email.com' },
          plano: { type: 'string', enum: ['comum', 'vip'], default: 'comum', example: 'comum' }
        }
      },
      Chamado: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          titulo: { type: 'string', example: 'Impressora não imprime' },
          descricao: { type: 'string', example: 'A impressora do caixa parou de responder.' },
          status: {
            type: 'string',
            enum: ['aberto', 'em_atendimento', 'resolvido'],
            example: 'aberto'
          },
          prioridade: { type: 'string', enum: ['normal', 'alta'], example: 'normal' },
          prazoHoras: { type: 'integer', example: 24 },
          userId: { type: 'integer', example: 1 }
        }
      },
      ChamadoCriarInput: {
        type: 'object',
        required: ['titulo', 'descricao', 'userId'],
        properties: {
          titulo: { type: 'string', example: 'Impressora não imprime' },
          descricao: { type: 'string', example: 'A impressora do caixa parou de responder.' },
          userId: { type: 'integer', example: 1 }
        }
      },
      ChamadoAtualizarInput: {
        type: 'object',
        required: ['titulo', 'descricao'],
        properties: {
          titulo: { type: 'string', example: 'Impressora sem toner' },
          descricao: { type: 'string', example: 'Aparece aviso de toner vazio.' }
        }
      },
      Mensagem: {
        type: 'object',
        properties: { mensagem: { type: 'string', example: 'Chamado excluído com sucesso.' } }
      },
      Erro: {
        type: 'object',
        properties: {
          erro: { type: 'string', example: 'Chamado não encontrado.' },
          detalhes: {
            type: 'array',
            description: 'Presente apenas em erros de validação (400).',
            items: {
              type: 'object',
              properties: {
                campo: { type: 'string', example: 'titulo' },
                mensagem: { type: 'string', example: 'O campo "titulo" é obrigatório.' }
              }
            }
          }
        }
      }
    }
  }
};

const outputFile = './swagger-output.json';
// As rotas usam caminhos completos (/usuarios, /chamados), então os arquivos de rota são lidos diretamente
const endpointsFiles = [
  './src/interfaces/routes/userRoutes.js',
  './src/interfaces/routes/ticketRoutes.js'
];

// O swagger-autogen não preserva o "schema" dos parâmetros em OpenAPI 3.
// Por isso o schema correto de cada parâmetro é reaplicado após a geração.
const schemasDeParametros = {
  id: { type: 'integer', minimum: 1, example: 1 },
  userId: { type: 'integer', minimum: 1, example: 1 },
  status: { type: 'string', enum: ['aberto', 'em_atendimento', 'resolvido'] }
};

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  const arquivo = path.resolve(__dirname, outputFile);
  const especificacao = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));

  Object.values(especificacao.paths).forEach((metodos) => {
    Object.values(metodos).forEach((operacao) => {
      (operacao.parameters || []).forEach((parametro) => {
        if (schemasDeParametros[parametro.name]) {
          parametro.schema = { ...schemasDeParametros[parametro.name] };
        }
      });
    });
  });

  fs.writeFileSync(arquivo, JSON.stringify(especificacao, null, 2));
});
