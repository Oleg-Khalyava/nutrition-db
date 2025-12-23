import Keycloak from 'keycloak-connect';
import session from 'express-session';
import * as dotenv from 'dotenv';

dotenv.config();

// Конфигурация сессии для Keycloak
export const sessionConfig: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || 'your-super-secret-session-key',
  resave: false,
  saveUninitialized: true,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 часа
  },
};

// Создание хранилища сессий в памяти (для development)
// В production рекомендуется использовать Redis
const memoryStore = new session.MemoryStore();

// Конфигурация Keycloak
export const keycloakConfig = {
  'confidential-port': 0,
  'bearer-only': true, // Backend API работает только с Bearer токенами
  'auth-server-url': process.env.KEYCLOAK_URL || 'http://localhost:8080',
  realm: process.env.KEYCLOAK_REALM || 'nutrition-realm',
  resource: process.env.KEYCLOAK_CLIENT_ID || 'nutrition-api',
  'ssl-required': 'external',
  credentials: {
    secret: process.env.KEYCLOAK_CLIENT_SECRET || '',
  },
};

// Создание экземпляра Keycloak
export const keycloak = new Keycloak({ store: memoryStore }, keycloakConfig);

