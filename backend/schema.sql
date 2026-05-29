-- ─────────────────────────────────────────
--  Inventory App — Database Schema
-- ─────────────────────────────────────────

CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

-- Item type categories
CREATE TABLE IF NOT EXISTS item_types (
  id        INT          AUTO_INCREMENT PRIMARY KEY,
  type_name VARCHAR(100) NOT NULL UNIQUE
);

-- Seed default types
INSERT IGNORE INTO item_types (type_name) VALUES
  ('Electronics'),
  ('Furniture'),
  ('Clothing'),
  ('Food & Beverage'),
  ('Books'),
  ('Stationery'),
  ('Sports & Outdoors'),
  ('Toys'),
  ('Health & Beauty'),
  ('Other');

-- Purchases (one purchase = many items)
CREATE TABLE IF NOT EXISTS purchases (
  id            INT       AUTO_INCREMENT PRIMARY KEY,
  purchase_date DATE      NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Items linked to a purchase
CREATE TABLE IF NOT EXISTS items (
  id              INT           AUTO_INCREMENT PRIMARY KEY,
  purchase_id     INT           NOT NULL,
  item_name       VARCHAR(255)  NOT NULL,
  item_type_id    INT           NOT NULL,
  stock_available TINYINT(1)    NOT NULL DEFAULT 1,
  created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_type_id)  REFERENCES item_types(id),
  FOREIGN KEY (purchase_id)   REFERENCES purchases(id) ON DELETE CASCADE
);
