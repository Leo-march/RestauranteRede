-- Execute no MySQL Workbench. Troque a senha placeholder antes da execução.
CREATE DATABASE IF NOT EXISTS comandas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS comandas_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'comandas_app'@'localhost' IDENTIFIED BY 'root';
GRANT SELECT, INSERT, UPDATE, DELETE ON comandas.* TO 'comandas_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON comandas_test.* TO 'comandas_app'@'localhost';
FLUSH PRIVILEGES;
