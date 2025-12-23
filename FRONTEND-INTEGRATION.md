# Инструкция по интеграции фронтенд приложения с Keycloak и Backend API

## 📋 Содержание

1. [Обзор архитектуры](#обзор-архитектуры)
2. [Настройка Keycloak для фронтенда](#настройка-keycloak-для-фронтенда)
3. [Создание React приложения с Vite](#создание-react-приложения-с-vite)
4. [Интеграция с Keycloak](#интеграция-с-keycloak)
5. [Работа с Backend API](#работа-с-backend-api)
6. [Примеры кода](#примеры-кода)
7. [Docker конфигурация](#docker-конфигурация)
8. [Troubleshooting](#troubleshooting)

---

## Обзор архитектуры

### Компоненты системы

```
┌─────────────────┐
│  React Frontend │  (Vite + React)
│   Port: 5173    │
└────────┬────────┘
         │
         │ HTTP запросы с Bearer токеном
         │
┌────────▼────────┐
│  Backend API    │  (Express + TypeORM)
│   Port: 3000    │
└────────┬────────┘
         │
         │ Проверка токена
         │
┌────────▼────────┐
│    Keycloak     │  (Authentication Server)
│   Port: 8080    │
└─────────────────┘
```

### Поток аутентификации

1. **Регистрация/Вход**: Пользователь регистрируется или входит через Keycloak
2. **Получение токена**: Keycloak выдает JWT токен (access_token)
3. **Хранение токена**: Фронтенд сохраняет токен (localStorage/sessionStorage)
4. **Запросы к API**: Фронтенд отправляет запросы с заголовком `Authorization: Bearer <token>`
5. **Проверка токена**: Backend API проверяет токен через Keycloak middleware

---

## Настройка Keycloak для фронтенда

### Шаг 1: Создать Client для фронтенда

> ⚠️ **Важно**: Это отдельный клиент от `nutrition-api` (backend клиента). 
> - `nutrition-api` - для backend (bearer-only, confidential)
> - `nutrition-frontend` - для фронтенда (public client, стандартный flow)

В Keycloak Admin Console (`http://localhost:8080/admin`):

1. Перейдите в realm `nutrition-realm`
2. Откройте раздел **"Clients"** → **"Create client"**
3. Настройки клиента:

   **General Settings:**
   - **Client type**: `OpenID Connect`
   - **Client ID**: `nutrition-frontend` ⚠️ **Важно!**

   **Capability config:**
   - **Client authentication**: ⚠️ **ВЫКЛЮЧИТЬ** (OFF) - публичный клиент
   - **Authorization**: выключено (OFF)
   - **Authentication flow**: оставить по умолчанию

   **Login settings:**
   - **Root URL**: `http://localhost:5173` (или ваш URL фронтенда)
   - **Valid redirect URIs**: 
     ```
     http://localhost:5173/*
     http://localhost:5173
     ```
   - **Web origins**: 
     ```
     http://localhost:5173
     ```
   - **Valid post logout redirect URIs**: 
     ```
     http://localhost:5173
     http://localhost:5173/*
     ```

4. Нажмите **"Save"**

### Шаг 2: Настроить Access settings

На странице настроек клиента `nutrition-frontend`:

1. Найдите раздел **"Access settings"**
2. Включите:
   - ✅ **Standard flow**: ON (для Authorization Code Flow)
   - ✅ **Direct access grants**: ON (для входа через форму)
   - ❌ **Implicit flow**: OFF (устаревший)
   - ❌ **Bearer-only**: OFF (это для backend, не для фронтенда)

3. Нажмите **"Save"**

### Шаг 3: Получить конфигурацию

После создания клиента вам понадобятся следующие данные:

- **Realm**: `nutrition-realm`
- **Client ID**: `nutrition-frontend`
- **Keycloak URL**: `http://localhost:8080`
- **Realm URL**: `http://localhost:8080/realms/nutrition-realm`

---

## Создание React приложения с Vite

### Шаг 1: Создать проект

```bash
npm create vite@latest nutrition-frontend -- --template react-ts
cd nutrition-frontend
npm install
```

### Шаг 2: Установить зависимости для Keycloak

```bash
npm install keycloak-js axios
npm install -D @types/keycloak-js
```

### Шаг 3: Структура проекта

```
nutrition-frontend/
├── src/
│   ├── components/
│   │   ├── Login.tsx          # Форма входа
│   │   ├── Register.tsx       # Форма регистрации
│   │   ├── ProductsList.tsx   # Список продуктов
│   │   └── ProtectedRoute.tsx # Защищенный маршрут
│   ├── services/
│   │   ├── keycloak.ts        # Конфигурация Keycloak
│   │   └── api.ts             # HTTP клиент для API
│   ├── context/
│   │   └── AuthContext.tsx    # Контекст аутентификации
│   ├── App.tsx
│   └── main.tsx
├── .env
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── vite.config.ts
```

---

## Интеграция с Keycloak

### Шаг 1: Конфигурация Keycloak

Создайте файл `src/services/keycloak.ts`:

```typescript
import Keycloak from 'keycloak-js';

// Конфигурация Keycloak клиента
const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'nutrition-realm',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'nutrition-frontend',
};

// Создание экземпляра Keycloak
export const keycloak = new Keycloak(keycloakConfig);

// Инициализация Keycloak
export const initKeycloak = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    keycloak
      .init({
        onLoad: 'check-sso', // Проверка существующей сессии
        checkLoginIframe: false, // Отключить проверку через iframe
        pkceMethod: 'S256', // Использовать PKCE для безопасности
      })
      .then((authenticated) => {
        resolve(authenticated);
      })
      .catch((error) => {
        console.error('Keycloak initialization error:', error);
        reject(error);
      });
  });
};

// Функция для входа
export const login = () => {
  keycloak.login();
};

// Функция для выхода
export const logout = () => {
  keycloak.logout();
};

// Функция для регистрации
export const register = () => {
  keycloak.register();
};

// Получение токена
export const getToken = (): string | undefined => {
  return keycloak.token;
};

// Проверка аутентификации
export const isAuthenticated = (): boolean => {
  return keycloak.authenticated || false;
};

// Обновление токена
export const updateToken = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    keycloak
      .updateToken(30) // Обновить если осталось меньше 30 секунд
      .then((refreshed) => {
        resolve(refreshed);
      })
      .catch((error) => {
        console.error('Token refresh error:', error);
        reject(error);
      });
  });
};

// Подписка на события
export const onTokenExpired = (callback: () => void) => {
  keycloak.onTokenExpired = callback;
};

export const onAuthSuccess = (callback: () => void) => {
  keycloak.onAuthSuccess = callback;
};

export const onAuthError = (callback: () => void) => {
  keycloak.onAuthError = callback;
};
```

### Шаг 2: Контекст аутентификации

Создайте файл `src/context/AuthContext.tsx`:

```typescript
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  keycloak,
  initKeycloak,
  login,
  logout,
  register,
  getToken,
  isAuthenticated,
  updateToken,
  onTokenExpired,
  onAuthSuccess,
} from '../services/keycloak';

interface AuthContextType {
  authenticated: boolean;
  loading: boolean;
  token: string | undefined;
  user: any;
  login: () => void;
  logout: () => void;
  register: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | undefined>(undefined);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const authStatus = await initKeycloak();
        setAuthenticated(authStatus);

        if (authStatus) {
          const currentToken = getToken();
          setToken(currentToken);

          // Загрузить информацию о пользователе
          await keycloak.loadUserProfile();
          setUser(keycloak.tokenParsed);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Настройка обработчиков событий
    onTokenExpired(() => {
      updateToken().then((refreshed) => {
        if (refreshed) {
          setToken(getToken());
        } else {
          setAuthenticated(false);
          setToken(undefined);
          setUser(null);
        }
      });
    });

    onAuthSuccess(() => {
      setAuthenticated(true);
      setToken(getToken());
      keycloak.loadUserProfile().then(() => {
        setUser(keycloak.tokenParsed);
      });
    });

    // Периодическое обновление токена (каждые 5 минут)
    const tokenRefreshInterval = setInterval(() => {
      if (authenticated) {
        updateToken().then((refreshed) => {
          if (refreshed) {
            setToken(getToken());
          }
        });
      }
    }, 5 * 60 * 1000);

    return () => {
      clearInterval(tokenRefreshInterval);
    };
  }, [authenticated]);

  const handleLogin = () => {
    login();
  };

  const handleLogout = () => {
    logout();
    setAuthenticated(false);
    setToken(undefined);
    setUser(null);
  };

  const handleRegister = () => {
    register();
  };

  return (
    <AuthContext.Provider
      value={{
        authenticated,
        loading,
        token,
        user,
        login: handleLogin,
        logout: handleLogout,
        register: handleRegister,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
```

### Шаг 3: Компонент входа

Создайте файл `src/components/Login.tsx`:

```typescript
import React from 'react';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { login, register } = useAuth();

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h2>Вход в систему</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button onClick={login} style={{ padding: '10px', fontSize: '16px' }}>
          Войти
        </button>
        <button onClick={register} style={{ padding: '10px', fontSize: '16px' }}>
          Зарегистрироваться
        </button>
      </div>
    </div>
  );
};
```

### Шаг 4: Защищенный маршрут

Создайте файл `src/components/ProtectedRoute.tsx`:

```typescript
import React, { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { Login } from './Login';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { authenticated, loading } = useAuth();

  if (loading) {
    return <div>Загрузка...</div>;
  }

  if (!authenticated) {
    return <Login />;
  }

  return <>{children}</>;
};
```

---

## Работа с Backend API

### Шаг 1: HTTP клиент для API

Создайте файл `src/services/api.ts`:

```typescript
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { getToken, updateToken } from './keycloak';

// Базовый URL API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Создание экземпляра axios
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцептор для добавления токена к запросам
apiClient.interceptors.request.use(
  async (config) => {
    // Обновить токен если нужно
    await updateToken();
    
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ошибок
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Токен истек или невалидный
      console.error('Unauthorized - redirecting to login');
      // Можно перенаправить на страницу входа
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API методы для продуктов
export const productsApi = {
  // Получить все продукты
  // Возвращает: { success: true, data: Product[], message: string }
  getAll: async (params?: { categoryId?: number; search?: string }) => {
    const response = await apiClient.get('/products', { params });
    return response.data; // { success: true, data: [...], message: "..." }
  },

  // Получить продукт по ID
  // Возвращает: { success: true, data: Product, message: string }
  getById: async (id: number) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data; // { success: true, data: {...}, message: "..." }
  },

  // Создать продукт
  // Возвращает: { success: true, data: Product, message: string }
  create: async (data: {
    name: string;
    description?: string;
    categoryId: number;
    proteins: number;
    fats: number;
    carbohydrates: number;
    calories: number;
  }) => {
    const response = await apiClient.post('/products', data);
    return response.data; // { success: true, data: {...}, message: "..." }
  },

  // Обновить продукт
  // Возвращает: { success: true, data: Product, message: string }
  update: async (
    id: number,
    data: {
      name?: string;
      description?: string;
      categoryId?: number;
      proteins?: number;
      fats?: number;
      carbohydrates?: number;
      calories?: number;
    }
  ) => {
    const response = await apiClient.put(`/products/${id}`, data);
    return response.data; // { success: true, data: {...}, message: "..." }
  },

  // Удалить продукт
  // Возвращает: { success: true, data: null, message: string }
  delete: async (id: number) => {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data; // { success: true, data: null, message: "..." }
  },
};

// API методы для категорий
export const categoriesApi = {
  // Получить все категории
  // Возвращает: { success: true, data: Category[], message: string }
  getAll: async () => {
    const response = await apiClient.get('/categories');
    return response.data; // { success: true, data: [...], message: "..." }
  },

  // Получить категорию по ID
  // Возвращает: { success: true, data: Category, message: string }
  getById: async (id: number) => {
    const response = await apiClient.get(`/categories/${id}`);
    return response.data; // { success: true, data: {...}, message: "..." }
  },

  // Создать категорию
  // Возвращает: { success: true, data: Category, message: string }
  create: async (data: { name: string; description?: string }) => {
    const response = await apiClient.post('/categories', data);
    return response.data; // { success: true, data: {...}, message: "..." }
  },

  // Обновить категорию
  // Возвращает: { success: true, data: Category, message: string }
  update: async (id: number, data: { name?: string; description?: string }) => {
    const response = await apiClient.put(`/categories/${id}`, data);
    return response.data; // { success: true, data: {...}, message: "..." }
  },

  // Удалить категорию
  // Возвращает: { success: true, data: null, message: string }
  delete: async (id: number) => {
    const response = await apiClient.delete(`/categories/${id}`);
    return response.data; // { success: true, data: null, message: "..." }
  },
};
```

### Шаг 2: Компонент списка продуктов

Создайте файл `src/components/ProductsList.tsx`:

```typescript
import React, { useEffect, useState } from 'react';
import { productsApi, categoriesApi } from '../services/api';

interface Product {
  id: number;
  name: string;
  description: string | null;
  categoryId: number;
  proteins: number;
  fats: number;
  carbohydrates: number;
  calories: number;
  category?: {
    id: number;
    name: string;
  };
}

interface Category {
  id: number;
  name: string;
  description: string | null;
}

export const ProductsList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Загрузить категории
      const categoriesResponse = await categoriesApi.getAll();
      // API возвращает { success: true, data: [...], message: "..." }
      setCategories(categoriesResponse.data || []);

      // Загрузить продукты
      const params = selectedCategory ? { categoryId: selectedCategory } : undefined;
      const productsResponse = await productsApi.getAll(params);
      // API возвращает { success: true, data: [...], message: "..." }
      setProducts(productsResponse.data || []);
    } catch (err: any) {
      // API возвращает { success: false, error: { message: "...", code: ... } }
      setError(err.response?.data?.error?.message || 'Ошибка загрузки данных');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Загрузка продуктов...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>Ошибка: {error}</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Список продуктов</h1>

      {/* Фильтр по категориям */}
      <div style={{ marginBottom: '20px' }}>
        <label>
          Фильтр по категории:
          <select
            value={selectedCategory || ''}
            onChange={(e) =>
              setSelectedCategory(e.target.value ? Number(e.target.value) : undefined)
            }
            style={{ marginLeft: '10px', padding: '5px' }}
          >
            <option value="">Все категории</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Таблица продуктов */}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #ccc' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Название</th>
            <th style={{ padding: '10px', textAlign: 'left' }}>Категория</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Белки</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Жиры</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Углеводы</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>Калории</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ padding: '20px', textAlign: 'center' }}>
                Продукты не найдены
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{product.name}</td>
                <td style={{ padding: '10px' }}>
                  {product.category?.name || 'Без категории'}
                </td>
                <td style={{ padding: '10px', textAlign: 'right' }}>
                  {product.proteins} г
                </td>
                <td style={{ padding: '10px', textAlign: 'right' }}>
                  {product.fats} г
                </td>
                <td style={{ padding: '10px', textAlign: 'right' }}>
                  {product.carbohydrates} г
                </td>
                <td style={{ padding: '10px', textAlign: 'right' }}>
                  {product.calories} ккал
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
```

### Шаг 3: Главный компонент приложения

Обновите `src/App.tsx`:

```typescript
import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ProductsList } from './components/ProductsList';
import { Login } from './components/Login';

const AppContent: React.FC = () => {
  const { authenticated, logout, user } = useAuth();

  return (
    <div>
      {authenticated && (
        <div style={{ padding: '10px', background: '#f0f0f0', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span>Пользователь: {user?.preferred_username || user?.email || 'Неизвестно'}</span>
            </div>
            <button onClick={logout}>Выйти</button>
          </div>
        </div>
      )}

      <ProtectedRoute>
        <ProductsList />
      </ProtectedRoute>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
```

### Шаг 4: Обновить main.tsx

Обновите `src/main.tsx`:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Переменные окружения

Создайте файл `.env` в корне фронтенд проекта:

```env
# Keycloak
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=nutrition-realm
VITE_KEYCLOAK_CLIENT_ID=nutrition-frontend

# Backend API
VITE_API_URL=http://localhost:3000/api
```

Создайте файл `.env.example`:

```env
# Keycloak
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=nutrition-realm
VITE_KEYCLOAK_CLIENT_ID=nutrition-frontend

# Backend API
VITE_API_URL=http://localhost:3000/api
```

---

## Docker конфигурация

### Dockerfile

Создайте `Dockerfile` в корне фронтенд проекта:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Копировать package files
COPY package*.json ./

# Установить зависимости
RUN npm ci

# Копировать исходный код
COPY . .

# Собрать приложение
RUN npm run build

# Production stage
FROM nginx:alpine

# Копировать собранное приложение
COPY --from=builder /app/dist /usr/share/nginx/html

# Копировать конфигурацию nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

Создайте `nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # SPA routing - все запросы на index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Кэширование статических файлов
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### docker-compose.yml

Создайте `docker-compose.yml` в корне фронтенд проекта:

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: nutrition_frontend
    ports:
      - "5173:80"
    environment:
      - VITE_KEYCLOAK_URL=${VITE_KEYCLOAK_URL:-http://localhost:8080}
      - VITE_KEYCLOAK_REALM=${VITE_KEYCLOAK_REALM:-nutrition-realm}
      - VITE_KEYCLOAK_CLIENT_ID=${VITE_KEYCLOAK_CLIENT_ID:-nutrition-frontend}
      - VITE_API_URL=${VITE_API_URL:-http://localhost:3000/api}
    networks:
      - nutrition_network
    restart: unless-stopped

networks:
  nutrition_network:
    external: true
```

**Важно**: Если фронтенд будет работать в Docker, нужно обновить переменные окружения:

```env
# Для работы в Docker (внутри Docker сети)
VITE_KEYCLOAK_URL=http://keycloak:8080
VITE_API_URL=http://app:3000/api

# Но для браузера нужны localhost URLs!
# Поэтому лучше использовать переменные окружения во время сборки
```

### Обновленный Dockerfile с переменными окружения

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Копировать package files
COPY package*.json ./

# Установить зависимости
RUN npm ci

# Копировать исходный код
COPY . .

# Принять переменные окружения для сборки
ARG VITE_KEYCLOAK_URL=http://localhost:8080
ARG VITE_KEYCLOAK_REALM=nutrition-realm
ARG VITE_KEYCLOAK_CLIENT_ID=nutrition-frontend
ARG VITE_API_URL=http://localhost:3000/api

ENV VITE_KEYCLOAK_URL=$VITE_KEYCLOAK_URL
ENV VITE_KEYCLOAK_REALM=$VITE_KEYCLOAK_REALM
ENV VITE_KEYCLOAK_CLIENT_ID=$VITE_KEYCLOAK_CLIENT_ID
ENV VITE_API_URL=$VITE_API_URL

# Собрать приложение
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Обновленный docker-compose.yml

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        VITE_KEYCLOAK_URL: http://localhost:8080
        VITE_KEYCLOAK_REALM: nutrition-realm
        VITE_KEYCLOAK_CLIENT_ID: nutrition-frontend
        VITE_API_URL: http://localhost:3000/api
    container_name: nutrition_frontend
    ports:
      - "5173:80"
    networks:
      - nutrition_network
    restart: unless-stopped

networks:
  nutrition_network:
    external: true
```

**Примечание**: Переменные окружения встраиваются в JavaScript код во время сборки. Для браузера всегда используйте `localhost`, так как браузер работает на хосте, а не внутри Docker сети.

---

## Интеграция с основным docker-compose.yml

Если хотите запускать фронтенд вместе с backend, добавьте в основной `docker-compose.yml`:

```yaml
services:
  # ... существующие сервисы (mariadb, keycloak, app) ...

  frontend:
    build:
      context: ./nutrition-frontend  # Путь к фронтенд проекту
      dockerfile: Dockerfile
      args:
        VITE_KEYCLOAK_URL: http://localhost:8080
        VITE_KEYCLOAK_REALM: nutrition-realm
        VITE_KEYCLOAK_CLIENT_ID: nutrition-frontend
        VITE_API_URL: http://localhost:3000/api
    container_name: nutrition_frontend
    ports:
      - "5173:80"
    networks:
      - nutrition_network
    depends_on:
      - app
      - keycloak
    restart: unless-stopped
```

---

## Запуск приложения

### Локальный режим (без Docker)

1. Убедитесь, что backend и Keycloak запущены:
   ```bash
   cd nutrition-db
   docker compose up -d mariadb keycloak
   npm run dev
   ```

2. Запустите фронтенд:
   ```bash
   cd nutrition-frontend
   npm install
   npm run dev
   ```

3. Откройте браузер: `http://localhost:5173`

### Docker режим

1. Соберите и запустите все сервисы:
   ```bash
   docker compose up -d --build
   ```

2. Откройте браузер: `http://localhost:5173`

---

## Формат ответов API

Все ответы API имеют стандартный формат:

**Успешный ответ:**
```json
{
  "success": true,
  "data": [...], // или объект для одного элемента
  "message": "Products retrieved successfully",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**Ошибочный ответ:**
```json
{
  "success": false,
  "error": {
    "message": "Product not found",
    "code": 404,
    "details": {}
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

При работе с API используйте `response.data.data` для получения данных из успешного ответа.

---

## API Endpoints Reference

### Продукты

| Метод | Endpoint | Авторизация | Описание |
|-------|----------|-------------|----------|
| GET | `/api/products` | Нет | Получить все продукты |
| GET | `/api/products/:id` | Нет | Получить продукт по ID |
| POST | `/api/products` | Да | Создать продукт |
| PUT | `/api/products/:id` | Да | Обновить продукт |
| DELETE | `/api/products/:id` | Да | Удалить продукт |

**Query параметры для GET `/api/products`:**
- `categoryId` (number) - фильтр по категории
- `search` (string) - поиск по имени

**Тело запроса для POST/PUT `/api/products`:**
```json
{
  "name": "string (required, max 255)",
  "description": "string (optional, max 1000)",
  "categoryId": "number (required, positive)",
  "proteins": "number (required, >= 0)",
  "fats": "number (required, >= 0)",
  "carbohydrates": "number (required, >= 0)",
  "calories": "number (required, >= 0)"
}
```

### Категории

| Метод | Endpoint | Авторизация | Описание |
|-------|----------|-------------|----------|
| GET | `/api/categories` | Нет | Получить все категории |
| GET | `/api/categories/:id` | Нет | Получить категорию по ID |
| POST | `/api/categories` | Да | Создать категорию |
| PUT | `/api/categories/:id` | Да | Обновить категорию |
| DELETE | `/api/categories/:id` | Да | Удалить категорию |

**Тело запроса для POST/PUT `/api/categories`:**
```json
{
  "name": "string (required)",
  "description": "string (optional)"
}
```

---

## Troubleshooting

### Проблема: "CORS error" при запросах к API

**Решение**: Убедитесь, что в backend (`src/app.ts`) настроен CORS:

```typescript
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*', // или конкретный URL фронтенда
    credentials: true,
  })
);
```

### Проблема: "Invalid redirect URI" в Keycloak

**Решение**: Проверьте настройки клиента в Keycloak:
- **Valid redirect URIs** должен содержать URL вашего фронтенда
- Например: `http://localhost:5173/*`

### Проблема: Токен не отправляется в запросах

**Решение**: 
1. Проверьте, что токен получен: `console.log(getToken())`
2. Убедитесь, что интерцептор axios настроен правильно
3. Проверьте, что пользователь аутентифицирован

### Проблема: "401 Unauthorized" при запросах к API

**Решение**:
1. Проверьте, что токен валидный и не истек
2. Убедитесь, что токен отправляется в заголовке: `Authorization: Bearer <token>`
3. Проверьте настройки Keycloak клиента `nutrition-api` (должен быть `bearer-only: true`)

### Проблема: Keycloak не доступен из Docker

**Решение**: 
- В Docker используйте имя сервиса: `http://keycloak:8080`
- Но в браузере всегда используйте `http://localhost:8080` (браузер работает на хосте)

### Проблема: Переменные окружения не работают

**Решение**:
- В Vite переменные окружения должны начинаться с `VITE_`
- После изменения `.env` перезапустите dev сервер
- В production переменные встраиваются во время сборки

---

## Дополнительные ресурсы

- [Keycloak JavaScript Adapter Documentation](https://www.keycloak.org/docs/latest/securing_apps/#_javascript_adapter)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Axios Documentation](https://axios-http.com/)

---

## Чеклист интеграции

- [ ] Keycloak клиент `nutrition-frontend` создан и настроен
- [ ] React приложение создано с Vite
- [ ] Keycloak JS установлен и настроен
- [ ] Контекст аутентификации создан
- [ ] Компоненты входа/регистрации созданы
- [ ] HTTP клиент для API настроен
- [ ] Компонент списка продуктов создан
- [ ] Переменные окружения настроены
- [ ] Docker конфигурация создана (если нужно)
- [ ] Приложение запущено и протестировано
- [ ] Регистрация работает
- [ ] Вход работает
- [ ] Список продуктов отображается
- [ ] Запросы к API работают с токеном

---

**Готово!** Теперь у вас есть полная инструкция по интеграции фронтенд приложения с Keycloak и Backend API! 🚀

