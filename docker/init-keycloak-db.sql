-- Создание базы данных Keycloak
CREATE DATABASE IF NOT EXISTS `keycloak` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Даём права пользователю Oleg на базу keycloak
-- Этот пользователь уже создан через MYSQL_USER
GRANT ALL PRIVILEGES ON `keycloak`.* TO 'Oleg'@'%';

FLUSH PRIVILEGES;

SELECT 'Keycloak database created and access granted to Oleg' AS message;
