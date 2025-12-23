import swaggerJsdoc from 'swagger-jsdoc';
import * as dotenv from 'dotenv';

dotenv.config();

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nutrition API',
      version: '2.0.0',
      description: 'Backend API для системы управления продуктами питания с авторизацией через Keycloak',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT токен от Keycloak. Формат: Bearer <token>',
        },
      },
    },
    security: [],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // Путь к файлам с JSDoc аннотациями
};

export const swaggerSpec = swaggerJsdoc(options);


