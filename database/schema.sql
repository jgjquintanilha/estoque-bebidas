-- =============================================================
-- Sistema de Controle de Estoque - Loja de Bebidas
-- Banco: MySQL 8 | Charset: utf8mb4
-- =============================================================

DROP DATABASE IF EXISTS estoque_bebidas;
CREATE DATABASE estoque_bebidas
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE estoque_bebidas;

-- -------------------------------------------------------------
-- Tabela de usuários (login)
-- -------------------------------------------------------------
CREATE TABLE usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabela de categorias
-- -------------------------------------------------------------
CREATE TABLE categorias (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(100) NOT NULL UNIQUE,
  descricao VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabela de produtos
-- -------------------------------------------------------------
CREATE TABLE produtos (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  nome               VARCHAR(150)   NOT NULL,
  marca              VARCHAR(100)   NOT NULL,
  categoria_id       INT            NOT NULL,
  volume_ml          INT            NOT NULL,
  teor_alcoolico     DECIMAL(5,2)   NOT NULL DEFAULT 0,
  preco_custo        DECIMAL(10,2)  NOT NULL,
  preco_venda        DECIMAL(10,2)  NOT NULL,
  quantidade_estoque INT            NOT NULL DEFAULT 0,
  estoque_minimo     INT            NOT NULL DEFAULT 0,
  codigo_barras      VARCHAR(50)    NOT NULL UNIQUE,
  ativo              BOOLEAN        NOT NULL DEFAULT TRUE,
  data_validade      DATE           NOT NULL DEFAULT '2027-12-31',
  criado_em          TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_produtos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  INDEX idx_produtos_nome (nome),
  INDEX idx_produtos_categoria (categoria_id),
  INDEX idx_produtos_ativo (ativo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabela de movimentações de estoque
-- firebase_uid fica reservado para a futura autenticação
-- -------------------------------------------------------------
CREATE TABLE movimentacoes_estoque (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  produto_id   INT          NOT NULL,
  tipo         ENUM('ENTRADA','SAIDA') NOT NULL,
  quantidade   INT          NOT NULL,
  motivo       VARCHAR(255) NULL,
  firebase_uid VARCHAR(128) NULL,
  criado_em    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_produto
    FOREIGN KEY (produto_id) REFERENCES produtos(id),
  INDEX idx_mov_produto (produto_id),
  INDEX idx_mov_tipo (tipo),
  INDEX idx_mov_criado (criado_em)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Dados de exemplo: categorias
-- -------------------------------------------------------------
INSERT INTO categorias (nome, descricao) VALUES
  ('Cervejas',            'Cervejas nacionais e importadas'),
  ('Vinhos',              'Vinhos tintos, brancos e rosés'),
  ('Destilados',          'Whisky, vodka, cachaça, gin e similares'),
  ('Refrigerantes',       'Refrigerantes em geral'),
  ('Sucos',               'Sucos naturais e industrializados'),
  ('Águas e Energéticos', 'Águas minerais, tônicas e energéticos');

-- -------------------------------------------------------------
-- Dados de exemplo: produtos (15 itens)
-- -------------------------------------------------------------
INSERT INTO produtos
  (nome, marca, categoria_id, volume_ml, teor_alcoolico, preco_custo, preco_venda,
   quantidade_estoque, estoque_minimo, codigo_barras, ativo)
VALUES
  ('Cerveja Heineken Long Neck',  'Heineken',        1,  330,  5.00,  4.50,  9.90, 100, 20, '7891000100101', TRUE),
  ('Cerveja Brahma Lata',         'Ambev',           1,  350,  4.90,  3.20,  6.50, 200, 30, '7891000100102', TRUE),
  ('Cerveja Corona Extra',        'Corona',          1,  330,  4.50,  5.50, 11.90,  80, 20, '7891000100103', TRUE),
  ('Vinho Tinto Cabernet Sauv.',  'Concha y Toro',   2,  750, 13.00, 35.00, 79.90,  40, 10, '7891000100104', TRUE),
  ('Vinho Branco Sauvignon',      'Casillero',       2,  750, 12.00, 40.00, 89.90,   5, 10, '7891000100105', TRUE),
  ('Whisky Johnnie Walker Red',   'Diageo',          3, 1000, 40.00, 95.00,149.90,   3,  5, '7891000100106', TRUE),
  ('Vodka Absolut',               'Absolut',         3, 1000, 40.00, 70.00,119.90,   2,  5, '7891000100107', TRUE),
  ('Cachaça 51',                  'Companhia Müller',3,  965, 39.00, 12.00, 24.90,  50, 10, '7891000100108', TRUE),
  ('Coca-Cola 2L',                'Coca-Cola',       4, 2000,  0.00,  6.00,  9.90, 150, 30, '7891000100109', TRUE),
  ('Guaraná Antarctica 2L',       'Ambev',           4, 2000,  0.00,  5.00,  8.50, 120, 30, '7891000100110', TRUE),
  ('Suco de Laranja 1L',          'Del Valle',       5, 1000,  0.00,  6.50, 11.90,  60, 15, '7891000100111', TRUE),
  ('Suco de Uva Integral 1,5L',   'Aurora',          5, 1500,  0.00, 10.00, 18.90,  30, 10, '7891000100112', TRUE),
  ('Água Mineral 500ml',          'Crystal',         6,  500,  0.00,  1.00,  2.50, 300, 50, '7891000100113', TRUE),
  ('Energético Red Bull',         'Red Bull',        6,  250,  0.00,  6.00, 12.90,  70, 20, '7891000100114', TRUE),
  ('Água Tônica 350ml',           'Schweppes',       6,  350,  0.00,  3.50,  6.90,  90, 20, '7891000100115', TRUE);