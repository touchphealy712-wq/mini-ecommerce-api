-- WARNING: running this file again deletes the old data in these three tables
CREATE DATABASE IF NOT EXISTS mini_ecommerce CHARACTER SET utf8mb4;
USE mini_ecommerce;

DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image VARCHAR(255),
  category_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);

INSERT INTO users (name, email) VALUES
  ('Sok Dara', 'dara@example.com'),
  ('Chan Sreyneang', 'sreyneang@example.com');

INSERT INTO categories (name, description) VALUES
  ('Computers', 'Laptops and desktops'),
  ('Accessories', 'Keyboards, mice and more');

INSERT INTO products (name, description, price, stock, image, category_id) VALUES
  ('Laptop Pro 14', '14 inch laptop', 899.99, 10, NULL, 1),
  ('Wireless Mouse', 'Bluetooth mouse', 12.50, 50, NULL, 2),
  ('Mechanical Keyboard', 'Keyboard with blue switches', 35.00, 25, NULL, 2);
