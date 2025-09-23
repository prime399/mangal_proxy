const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Mangalmay Digital Proxy API',
      version: '1.0.0',
      description: 'A proxy API for Mangalmay Digital services, with interactive documentation.',
    },
    servers: [
      {
        url: '/api',
        description: 'Local development server',
      },
    ],
  },
  // Path to the API docs
  // This should point to the files where the JSDoc comments are written
  apis: ['./api/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
