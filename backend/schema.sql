CREATE DATABASE IF NOT EXISTS forgot_password_db;
USE forgot_password_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  last_reset_date DATE NULL,           -- enforces "once per day"
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);