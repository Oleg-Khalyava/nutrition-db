import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { errorResponse } from '../utils/response';
import { logger } from '../config/logger';

/**
 * Централизованный middleware для обработки ошибок
 * Должен быть последним middleware в цепочке
 */
export function errorMiddleware(
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Если ошибка уже обработана, пропускаем
  if (res.headersSent) {
    return next(error);
  }

  // Обработка кастомных ошибок приложения
  if (error instanceof AppError) {
    logger.warn({
      message: error.message,
      statusCode: error.statusCode,
      path: req.path,
      method: req.method,
    });

    // Для ошибок валидации добавляем детали
    if (error instanceof ValidationError) {
      return res.status(error.statusCode).json(
        errorResponse(error.message, error.statusCode, error.errors)
      );
    }

    return res.status(error.statusCode).json(
      errorResponse(error.message, error.statusCode)
    );
  }

  // Обработка ошибок TypeORM/БД
  if (error.name === 'QueryFailedError') {
    logger.error({
      message: 'Database query failed',
      error: error.message,
      path: req.path,
    });

    return res.status(500).json(
      errorResponse('Database error occurred', 500)
    );
  }

  // Обработка ошибок подключения к БД
  if (error.name === 'ConnectionError' || error.name === 'ConnectionNotFoundError') {
    logger.error({
      message: 'Database connection error',
      error: error.message,
    });

    return res.status(503).json(
      errorResponse('Service temporarily unavailable', 503)
    );
  }

  // Обработка непредвиденных ошибок
  logger.error({
    message: 'Unhandled error',
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
  });

  // В production не отправляем детали ошибки клиенту
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message || 'Internal server error';

  return res.status(500).json(errorResponse(message, 500));
}




