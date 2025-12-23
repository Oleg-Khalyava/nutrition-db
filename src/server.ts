import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { createApp } from './app';
import { AppDataSource } from './config/database';
import { logger } from './config/logger';

// Загрузка переменных окружения
dotenv.config();

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    // Подключение к базе данных
    logger.info('Connecting to database...');
    await AppDataSource.initialize();
    logger.info('Database connected successfully');

    // Создание Express приложения
    const app = createApp();

    // Запуск сервера
    const server = app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Swagger documentation: http://localhost:${PORT}/api-docs`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, closing server gracefully...`);

      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          await AppDataSource.destroy();
          logger.info('Database connection closed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Форсированный выход через 10 секунд
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();


