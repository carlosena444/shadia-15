-- MySQL schema for quince-invitados
CREATE DATABASE IF NOT EXISTS quince_invitados;
USE quince_invitados;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  is_admin TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guests (
  id VARCHAR(36) PRIMARY KEY,
  full_name TEXT NOT NULL,
  table_number INT NOT NULL,
  qr_code TEXT NOT NULL,
  arrived TINYINT(1) DEFAULT 0,
  arrival_time DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS arrival_history (
  id VARCHAR(36) PRIMARY KEY,
  guest_id VARCHAR(36) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE
);

CREATE INDEX idx_guests_table_number ON guests (table_number);
CREATE INDEX idx_guests_arrived ON guests (arrived);
