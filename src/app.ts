import express, { Application } from 'express';
import cors from 'cors';
import session from 'express-session';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import 'reflect-metadata';

import { logger } from './config/logger';
import { sessionConfig, keycloak } from './config/keycloak';
import { swaggerSpec } from './config/swagger';
import { errorMiddleware } from './middleware/error.middleware';
import routes from './routes';

export function createApp(): Application {
  const app: Application = express();

  // Middleware для парсинга JSON
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
      credentials: true,
    })
  );

  // HTTP логирование через Pino
  app.use(
    pinoHttp({
      logger,
      autoLogging: true,
      customLogLevel: (_req, res, err) => {
        if (res.statusCode >= 400 && res.statusCode < 500) {
          return 'warn';
        } else if (res.statusCode >= 500 || err) {
          return 'error';
        }
        return 'info';
      },
    })
  );

  // Session для Keycloak
  app.use(session(sessionConfig));

  // Инициализация Keycloak
  app.use(keycloak.middleware());

  // Health check endpoint (публичный)
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // Swagger документация (публичный)
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // API роуты
  app.use('/api', routes);

  // Обработка несуществующих маршрутов
  app.use('*', (_req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: 'Route not found',
        code: 404,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Middleware обработки ошибок (должен быть последним)
  app.use(errorMiddleware);

  return app;
}

