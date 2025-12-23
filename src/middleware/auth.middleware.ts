import { Request, Response, NextFunction } from 'express';
import { keycloak } from '../config/keycloak';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { logger } from '../config/logger';

/**
 * Middleware для проверки JWT токена через Keycloak
 * Backend API ВСЕГДА проверяет токен, даже если Frontend Server уже проверил
 */
export const authMiddleware = keycloak.protect();

/**
 * Middleware для проверки ролей пользователя
 * @param roles - массив допустимых ролей
 */
export function requireRoles(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const kauth = (req as any).kauth;

      if (!kauth || !kauth.grant) {
        throw new UnauthorizedError('No authentication token provided');
      }

      const token = kauth.grant.access_token;
      const userRoles = token.content?.realm_access?.roles || [];

      const hasRole = roles.some((role) => userRoles.includes(role));

      if (!hasRole) {
        logger.warn(
          `User ${token.content?.preferred_username || 'unknown'} attempted to access resource requiring roles: ${roles.join(', ')}`
        );
        throw new ForbiddenError('Insufficient permissions');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Middleware для извлечения информации о пользователе из токена
 * Добавляет req.user для удобства
 */
export function extractUserInfo(req: Request, _res: Response, next: NextFunction) {
  try {
    const kauth = (req as any).kauth;

    if (kauth && kauth.grant && kauth.grant.access_token) {
      const token = kauth.grant.access_token;
      (req as any).user = {
        id: token.content?.sub,
        username: token.content?.preferred_username,
        email: token.content?.email,
        roles: token.content?.realm_access?.roles || [],
      };
    }

    next();
  } catch (error) {
    next(error);
  }
}

