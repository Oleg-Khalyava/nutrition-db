/**
 * Расширение Express Request для добавления данных пользователя из Keycloak
 */
export interface AuthenticatedRequest extends Request {
  kauth?: {
    grant?: {
      access_token?: {
        token?: string;
        content?: {
          sub?: string;
          preferred_username?: string;
          email?: string;
          realm_access?: {
            roles?: string[];
          };
        };
      };
    };
  };
}


