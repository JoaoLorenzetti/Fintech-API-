import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fintech API',
      version: '1.0.0',
      description: 'API RESTful de carteira digital com transferências, autenticação JWT e transações ACID',
      contact: {
        name: 'Suporte da API',
        email: 'suporte@fintechapi.com',
      },
    },
    servers: [
      {
        url: 'https://fintech-api-production-b9cc.up.railway.app/api/v1',
        description: 'Servidor de produção',
      },
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Servidor de desenvolvimento',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
