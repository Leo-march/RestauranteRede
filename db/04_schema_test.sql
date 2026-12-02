-- Execute opcionalmente no Workbench para preparar o banco de testes.
CREATE DATABASE IF NOT EXISTS comandas_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Copie a estrutura de db/02_schema.sql trocando USE comandas por USE comandas_test.
