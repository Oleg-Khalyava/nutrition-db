# Nutrition API

Backend API для системы управления продуктами питания с авторизацией через Keycloak, TypeORM и Express.

## 🛠️ Стек

- Express.js + TypeScript
- TypeORM + MariaDB
- Keycloak (OAuth2/OIDC)
- Zod (валидация)
- Docker Compose

---

## 🚀 Быстрый старт

### 1. Установка

```bash
npm install
cp env.example .env
# Отредактируйте .env (пароли, KEYCLOAK_CLIENT_SECRET)
```

### 2. Запуск

**Вариант A: Локальный запуск приложения**
```bash
npm run docker:up:infra  # MariaDB + Keycloak
npm run dev              # Приложение локально
```

**Вариант B: Полный Docker (с hot-reload)**
```bash
npm run docker:up:all    # Всё в Docker
npm run docker:logs:app  # Логи приложения
```

> 💡 **Hot-reload**: Изменения в `src/` автоматически применяются. Подробнее: [DOCKER-HOT-RELOAD.md](./DOCKER-HOT-RELOAD.md)

### 3. Настройка Keycloak

1. Откройте http://localhost:8080 (admin / admin)
2. Создайте realm `nutrition-realm`
3. Создайте client `nutrition-api` (confidential)
4. Скопируйте Client Secret в `.env`

### 4. Миграции

```bash
npm run migration:run
```

### 5. Проверка

- Health: http://localhost:3000/health
- Swagger: http://localhost:3000/api-docs
- API: http://localhost:3000/api/categories

---

## 📋 Команды

### Разработка
```bash
npm run dev              # Development с hot-reload
npm run build            # Компиляция TypeScript
npm start                # Production режим
```

### Миграции
```bash
npm run migration:run    # Применить миграции
npm run migration:revert # Откатить последнюю
npm run migration:show   # Статус миграций
```

### Docker
```bash
npm run docker:up:infra  # Только инфраструктура
npm run docker:up:all    # Всё включая приложение
npm run docker:down      # Остановить всё
npm run docker:logs:app  # Логи приложения
npm run docker:rebuild   # Пересобрать образ
```

---

## 📂 Структура проекта

```
src/
├── app.ts              # Инициализация Express
├── server.ts           # Точка входа
├── config/             # Конфигурации (БД, Keycloak, logger)
├── entities/           # TypeORM модели
├── migrations/         # Миграции БД
├── controllers/       # REST контроллеры
├── services/          # Бизнес-логика
├── repositories/      # Репозитории
├── dto/               # DTO с Zod схемами
├── middleware/        # Express middleware
├── routes/            # API маршруты
└── utils/             # Утилиты
```

---

## 🔐 API Endpoints

### Публичные
- `GET /api/categories` - Список категорий
- `GET /api/categories/:id` - Категория по ID
- `GET /api/products` - Список продуктов (query: `categoryId`, `search`)
- `GET /api/products/:id` - Продукт по ID

### Защищенные (требуют JWT токен)
- `POST /api/categories` - Создать категорию
- `PUT /api/categories/:id` - Обновить категорию
- `DELETE /api/categories/:id` - Удалить категорию
- `POST /api/products` - Создать продукт
- `PUT /api/products/:id` - Обновить продукт
- `DELETE /api/products/:id` - Удалить продукт

**Авторизация:** `Authorization: Bearer <jwt_token>`

---

## 🗄️ База данных

- **nutrition** - бизнес-данные (продукты, категории)
- **keycloak** - данные авторизации

**Важно:** Все изменения схемы БД только через миграции!

---

## 📚 Документация

- **Docker и Hot-reload**: [DOCKER-HOT-RELOAD.md](./DOCKER-HOT-RELOAD.md) - подробное объяснение для новичков
- **Swagger UI**: http://localhost:3000/api-docs
- **Keycloak Admin**: http://localhost:8080

---

## 🔧 Переменные окружения

Основные переменные в `.env`:

```env
# Режим запуска
DB_HOST=localhost          # localhost (локально) или mariadb (Docker)
KEYCLOAK_URL=http://localhost:8080  # localhost (локально) или http://keycloak:8080 (Docker)

# База данных
DB_NAME=nutrition
DB_USER=nutrition_user
DB_PASSWORD=your_password

# Keycloak
KEYCLOAK_REALM=nutrition-realm
KEYCLOAK_CLIENT_ID=nutrition-api
KEYCLOAK_CLIENT_SECRET=your_client_secret
```

> В Docker режиме `DB_HOST` и `KEYCLOAK_URL` настраиваются автоматически в `docker-compose.yml`

---

## 🐛 Troubleshooting

**Ошибка подключения к БД:**
- Проверьте что Docker контейнеры запущены: `docker compose ps`
- В Docker режиме: `DB_HOST=mariadb` (не localhost!)
- В локальном режиме: `DB_HOST=localhost`

**Hot-reload не работает:**
- Проверьте логи: `npm run docker:logs:app`
- Убедитесь что файл сохранён (не только в буфере редактора)

**401 Unauthorized:**
- Проверьте JWT токен (не истёк ли)
- Проверьте `KEYCLOAK_CLIENT_SECRET` в `.env`

---

## 📝 Коммиты

Формат: `тип: краткое описание`

Типы: `feat`, `fix`, `docs`, `refactor`, `migration`, `chore`

---

## 🔗 Полезные ссылки

- [TypeORM](https://typeorm.io)
- [Keycloak](https://www.keycloak.org/documentation)
- [Zod](https://zod.dev)
- [Express](https://expressjs.com)
