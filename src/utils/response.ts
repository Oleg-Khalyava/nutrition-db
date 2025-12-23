/**
 * Стандартный формат успешного ответа API
 */
export interface ApiSuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}

/**
 * Стандартный формат ошибочного ответа API
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code: number;
    details?: any;
  };
  timestamp: string;
}

/**
 * Создание успешного ответа
 */
export function successResponse<T>(data: T, message?: string): ApiSuccessResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Создание ошибочного ответа
 */
export function errorResponse(
  message: string,
  statusCode: number = 500,
  details?: any
): ApiErrorResponse {
  return {
    success: false,
    error: {
      message,
      code: statusCode,
      details,
    },
    timestamp: new Date().toISOString(),
  };
}


