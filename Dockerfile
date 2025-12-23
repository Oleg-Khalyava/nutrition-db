# Dockerfile для development режима с hot-reload
FROM node:18-alpine

# Установка рабочей директории
WORKDIR /app

# Копирование package.json и package-lock.json
COPY package*.json ./

# Установка зависимостей
RUN npm ci

# Копирование остальных файлов (будет перезаписано volume в docker-compose)
COPY . .

# Открытие порта
EXPOSE 3000

# Команда по умолчанию (будет перезаписана в docker-compose для dev режима)
CMD ["npm", "run", "dev"]

