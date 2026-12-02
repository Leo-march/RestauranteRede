USE comandas;
CREATE TABLE IF NOT EXISTS mesas (
 id TINYINT UNSIGNED PRIMARY KEY, linha TINYINT UNSIGNED NOT NULL, coluna TINYINT UNSIGNED NOT NULL,
 UNIQUE KEY uq_mesa_posicao (linha,coluna)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO mesas(id,linha,coluna) VALUES
(1,1,1),(2,1,2),(3,1,3),(4,1,4),(5,1,5),(6,2,1),(7,2,2),(8,2,3),(9,2,4),(10,2,5),(11,3,1),(12,3,2),(13,3,3),(14,3,4),(15,3,5),(16,4,1),(17,4,2),(18,4,3),(19,4,4),(20,4,5);
CREATE TABLE IF NOT EXISTS garcons (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(80) NOT NULL UNIQUE,
 pin_hash VARCHAR(255) NOT NULL, papel ENUM('garcom','gerente') NOT NULL DEFAULT 'garcom',
 ativo TINYINT(1) NOT NULL DEFAULT 1, tentativas_falhas TINYINT UNSIGNED NOT NULL DEFAULT 0,
 bloqueado_ate DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS menu_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(120) NOT NULL,
 categoria ENUM('Bebidas','Pratos','Petiscos','Drinks','Outros') NOT NULL,
 preco_centavos INT UNSIGNED NOT NULL, ativo TINYINT(1) NOT NULL DEFAULT 1,
 INDEX ix_menu_categoria (categoria,ativo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS comandas (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, status ENUM('aberta','fechada') NOT NULL DEFAULT 'aberta',
 aberta_por_garcom_id BIGINT UNSIGNED NOT NULL, aberta_em DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()), fechada_em DATETIME NULL,
 INDEX ix_comandas_status (status), FOREIGN KEY fk_comanda_garcom (aberta_por_garcom_id) REFERENCES garcons(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS comanda_mesas (
 comanda_id BIGINT UNSIGNED NOT NULL, mesa_id TINYINT UNSIGNED NOT NULL, ativa TINYINT NULL,
 PRIMARY KEY(comanda_id,mesa_id), UNIQUE KEY uq_mesa_ativa (mesa_id,ativa),
 FOREIGN KEY fk_cm_comanda (comanda_id) REFERENCES comandas(id), FOREIGN KEY fk_cm_mesa (mesa_id) REFERENCES mesas(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS comanda_itens (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, comanda_id BIGINT UNSIGNED NOT NULL,
 menu_item_id BIGINT UNSIGNED NULL, nome_snapshot VARCHAR(120) NOT NULL, preco_unitario_centavos INT UNSIGNED NOT NULL,
 quantidade INT UNSIGNED NOT NULL, observacao VARCHAR(300) NOT NULL DEFAULT '', criado_em DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
 INDEX ix_itens_comanda (comanda_id), FOREIGN KEY fk_item_comanda (comanda_id) REFERENCES comandas(id),
 FOREIGN KEY fk_item_menu (menu_item_id) REFERENCES menu_items(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS pagamentos (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, comanda_id BIGINT UNSIGNED NOT NULL,
 forma ENUM('dinheiro','cartao','pix') NOT NULL, valor_centavos INT UNSIGNED NOT NULL,
 registrado_por_garcom_id BIGINT UNSIGNED NOT NULL, pago_em DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
 UNIQUE KEY uq_pagamento_comanda(comanda_id), INDEX ix_pag_garcom(registrado_por_garcom_id),
 FOREIGN KEY fk_pag_comanda(comanda_id) REFERENCES comandas(id), FOREIGN KEY fk_pag_garcom(registrado_por_garcom_id) REFERENCES garcons(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
