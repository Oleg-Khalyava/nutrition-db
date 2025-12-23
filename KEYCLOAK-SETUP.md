# Подробная инструкция по настройке Keycloak клиента

## 📋 Что нужно настроить

Для работы вашего Backend API нужен клиент в Keycloak со следующими параметрами:
- **Realm**: `nutrition-realm`
- **Client ID**: `nutrition-api`
- **Client Protocol**: `openid-connect`
- **Access Type**: `confidential` (требуется Client Secret)
- **Bearer-only**: `true` (только проверка токенов, без редиректов)

---

## 🚀 Пошаговая инструкция

### Шаг 1: Открыть Keycloak Admin Console

1. Убедитесь, что Keycloak запущен:
   ```bash
   docker compose ps
   ```
   Должен быть статус `Up` для `nutrition_keycloak`

2. Откройте в браузере: **http://localhost:8080**

3. Дождитесь загрузки страницы (может занять 30-60 секунд при первом запуске)

---

### Шаг 2: Войти в админ-панель

1. В правом верхнем углу нажмите **"Administration Console"**
   - Или перейдите напрямую: http://localhost:8080/admin

2. Введите учётные данные:
   - **Username**: `admin`
   - **Password**: `admin`

3. Нажмите **"Sign In"**

> ⚠️ **Важно**: После первого входа рекомендуется изменить пароль администратора в настройках профиля.

---

### Шаг 3: Создать Realm

Realm - это изолированное пространство для вашего приложения.

1. В левом верхнем углу найдите выпадающий список с текстом **"master"** (это realm по умолчанию)

2. Нажмите на него и выберите **"Create Realm"**
   - Или нажмите на **"Create Realm"** в левом меню

3. В форме создания realm:
   - **Realm name**: `nutrition-realm` ⚠️ **ТОЧНО ТАК, как указано!**
   - Остальные поля оставьте по умолчанию

4. Нажмите **"Create"**

✅ **Готово!** Realm создан. Вы автоматически переключитесь на новый realm `nutrition-realm`.

---

### Шаг 4: Создать Client (приложение)

Client - это ваше Backend API приложение, которое будет использовать Keycloak для авторизации.

#### 4.1. Открыть форму создания клиента

1. В левом меню найдите раздел **"Clients"** и нажмите на него

2. Нажмите кнопку **"Create client"** (справа вверху)

#### 4.2. Шаг 1 - General Settings

1. **Client type**: выберите `OpenID Connect`
   - Это стандартный протокол для авторизации

2. **Client ID**: введите `nutrition-api` ⚠️ **ТОЧНО ТАК, как указано!**
   - Это значение должно совпадать с `KEYCLOAK_CLIENT_ID` в вашем `.env` файле

3. Нажмите **"Next"**

#### 4.3. Шаг 2 - Capability config

**ВАЖНО: Эти настройки критичны для работы!**

1. **Client authentication**: ⚠️ **ВКЛЮЧИТЕ** (переключите в положение **ON**)
   - Это делает client "confidential" - требуется секретный ключ для доступа
   - Без этого Client Secret не будет работать

2. **Authorization**: оставьте выключенным (OFF)
   - Нам не нужна авторизация на уровне ресурсов

3. **Authentication flow**: оставьте по умолчанию

4. Остальные настройки оставьте по умолчанию

5. Нажмите **"Next"**

#### 4.4. Шаг 3 - Login settings

**Настройки для development режима:**

1. **Root URL**: оставьте пустым

2. **Home URL**: оставьте пустым

3. **Valid redirect URIs**: введите `*` (звёздочка)
   - ⚠️ В production укажите конкретные URL вашего приложения
   - Например: `http://localhost:3000/*`, `https://yourdomain.com/*`

4. **Web origins**: введите `*` (звёздочка)
   - ⚠️ В production укажите конкретные домены
   - Например: `http://localhost:3000`, `https://yourdomain.com`

5. **Valid post logout redirect URIs**: оставьте пустым

6. **Backchannel logout URL**: оставьте пустым

7. Нажмите **"Save"**

✅ **Готово!** Client создан. Вы будете перенаправлены на страницу настроек client.

---

### Шаг 5: Дополнительные настройки Client

После создания client нужно проверить и настроить дополнительные параметры:

#### 5.1. Проверить Access Type

1. Убедитесь, что вы находитесь на странице настроек client `nutrition-api`

2. Найдите раздел **"General settings"** (вверху страницы)

3. Проверьте что **"Client authentication"** включено (ON)
   - Если выключено - включите и сохраните

#### 5.2. Настроить Access settings (важно!)

1. Найдите раздел **"Access settings"** на странице настроек client

2. Проверьте следующие настройки:

   - **Standard flow**: можно включить (ON) - для будущего использования
   - **Direct access grants**: можно включить (ON) - для тестирования через Postman/cURL
   - **Implicit flow**: выключено (OFF) - устаревший, не используем
   - **Service accounts roles**: выключено (OFF) - не нужно

3. **Важно для Backend API:**
   - **Bearer-only**: ⚠️ **ДОЛЖНО БЫТЬ ВКЛЮЧЕНО** (ON)
     - Это означает, что client только проверяет токены, не выполняет редиректы
     - Соответствует настройке `bearer-only: true` в вашем коде

4. Нажмите **"Save"** если что-то изменили

---

### Шаг 6: Получить Client Secret

Client Secret - это секретный ключ, который ваш Backend API будет использовать для проверки JWT токенов.

1. Убедитесь, что вы находитесь на странице настроек client `nutrition-api`

2. Перейдите на вкладку **"Credentials"** (вверху страницы)

3. Найдите поле **"Client secret"**

4. Нажмите кнопку **"Copy"** рядом с секретом
   - Или выделите и скопируйте вручную (Ctrl+C)

5. Откройте файл `.env` в корне проекта

6. Найдите строку:
   ```env
   KEYCLOAK_CLIENT_SECRET=your-client-secret-here
   ```

7. Замените `your-client-secret-here` на скопированный секрет:
   ```env
   KEYCLOAK_CLIENT_SECRET=ваш-скопированный-секрет-здесь
   ```

8. Сохраните файл `.env`

> 💡 **Совет**: Client Secret можно посмотреть только один раз при создании. 
> Если потеряли - создайте новый в разделе "Credentials" → "Regenerate Secret".

---

### Шаг 7: Проверка настройки

Проверьте, что всё настроено правильно:

#### 7.1. Проверка в Keycloak:

- ✅ Realm `nutrition-realm` существует
- ✅ Client `nutrition-api` существует
- ✅ Client authentication включено (ON)
- ✅ Bearer-only включено (ON)
- ✅ Client Secret скопирован

#### 7.2. Проверка в .env файле:

```env
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=nutrition-realm
KEYCLOAK_CLIENT_ID=nutrition-api
KEYCLOAK_CLIENT_SECRET=ваш-секрет-здесь
```

#### 7.3. Перезапуск приложения:

После изменения `.env` файла перезапустите приложение:

```bash
# Остановите приложение (Ctrl+C в терминале где оно запущено)
# Затем запустите снова:
npm run dev
```

---

## 🧪 Тестирование настройки

### Тест 1: Проверка подключения к Keycloak

После перезапуска приложения проверьте логи. Должны быть сообщения об успешном подключении к Keycloak.

### Тест 2: Получение JWT токена

Создайте тестового пользователя и получите токен:

#### 2.1. Создать пользователя в Keycloak:

1. В Keycloak Admin Console перейдите в **"Users"** (левое меню)

2. Нажмите **"Create new user"** (справа вверху)

3. Заполните форму:
   - **Username**: `testuser` (или любое другое имя)
   - **Email**: `test@example.com` (опционально)
   - **First name**: `Test` (опционально)
   - **Last name**: `User` (опционально)
   - **Email verified**: включите (для упрощения тестирования)

4. Нажмите **"Create"**

5. Установите пароль:
   - Откройте созданного пользователя
   - Перейдите на вкладку **"Credentials"**
   - Нажмите **"Set password"**
   - Введите пароль: `testpassword` (или любой другой)
   - ❌ **Temporary**: выключите (чтобы не требовало смену пароля при первом входе)
   - Нажмите **"Save"**
   - В появившемся диалоге подтвердите: **"Save password"**

#### 2.2. Получить токен через cURL:

```bash
curl -X POST "http://localhost:8080/realms/nutrition-realm/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=nutrition-api" \
  -d "client_secret=ВАШ_CLIENT_SECRET_ИЗ_ENV" \
  -d "username=testuser" \
  -d "password=testpassword" \
  -d "grant_type=password"
```

**Ответ будет содержать:**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJ...",
  "expires_in": 300,
  "refresh_expires_in": 1800,
  "token_type": "Bearer",
  "not-before-policy": 0,
  "scope": "profile email"
}
```

### Тест 3: Использование токена для доступа к защищённым endpoints

```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ВАШ_ACCESS_TOKEN" \
  -d '{"name": "Новая категория", "description": "Описание"}'
```

Если всё настроено правильно, вы получите ответ `201 Created` с данными созданной категории.

---

## 🔍 Возможные проблемы и решения

### Проблема: "Invalid client credentials"

**Причина**: Неправильный Client Secret или Client ID

**Решение**:
1. Проверьте что `KEYCLOAK_CLIENT_ID=nutrition-api` в `.env`
2. Проверьте что `KEYCLOAK_CLIENT_SECRET` правильный (скопирован из Keycloak)
3. Убедитесь, что Client authentication включено в настройках client

### Проблема: "401 Unauthorized" при запросе к защищённым endpoints

**Причина**: Токен не передан или неверный

**Решение**:
1. Проверьте заголовок: `Authorization: Bearer <token>`
2. Убедитесь, что токен не истёк (обычно 5 минут)
3. Проверьте что токен получен для правильного realm (`nutrition-realm`)

### Проблема: "Realm does not exist"

**Причина**: Realm не создан или неправильное имя

**Решение**:
1. Проверьте что realm `nutrition-realm` существует в Keycloak
2. Проверьте что `KEYCLOAK_REALM=nutrition-realm` в `.env`

### Проблема: Keycloak недоступен

**Причина**: Keycloak не запущен или неправильный URL

**Решение**:
1. Проверьте статус: `docker compose ps`
2. Проверьте логи: `npm run docker:logs:keycloak`
3. Проверьте что `KEYCLOAK_URL=http://localhost:8080` (для локального режима)

---

## 📝 Краткая шпаргалка настроек

### В Keycloak:

```
Realm: nutrition-realm
Client ID: nutrition-api
Client Protocol: openid-connect
Client authentication: ON
Bearer-only: ON
Valid redirect URIs: *
Web origins: *
```

### В .env файле:

```env
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=nutrition-realm
KEYCLOAK_CLIENT_ID=nutrition-api
KEYCLOAK_CLIENT_SECRET=<скопировать из Keycloak>
```

---

## ✅ Чеклист настройки

- [ ] Keycloak запущен и доступен на http://localhost:8080
- [ ] Создан realm `nutrition-realm`
- [ ] Создан client `nutrition-api`
- [ ] Client authentication включено (ON)
- [ ] Bearer-only включено (ON)
- [ ] Client Secret скопирован в `.env`
- [ ] Приложение перезапущено после изменения `.env`
- [ ] Тестовый пользователь создан
- [ ] Токен получен успешно
- [ ] Защищённые endpoints работают с токеном

---

**Готово!** Keycloak настроен и готов к работе! 🚀

