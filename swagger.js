const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'API de Suporte Técnico (Helpdesk)',
    description: 'API RESTful com Clean Architecture, SOLID e Padrões GoF (Singleton e Strategy)'
  },
  host: 'localhost:3000',
  schemes: ['http']
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./src/index.js'];

swaggerAutogen(outputFile, endpointsFiles, doc);