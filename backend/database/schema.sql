-- MySQL schema for the internship evaluation app.
CREATE DATABASE IF NOT EXISTS evaluations_stagiaires CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE evaluations_stagiaires;

CREATE TABLE IF NOT EXISTS admin (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  adress VARCHAR(255) NOT NULL UNIQUE,
  mdps   VARCHAR(255) NOT NULL COMMENT 'bcrypt hash'
);

-- Internships ("user" name kept for compatibility with the existing database)
CREATE TABLE IF NOT EXISTS user (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  Intitule VARCHAR(255) NOT NULL COMMENT 'Internship title',
  Nomf     VARCHAR(255) NOT NULL COMMENT 'Intern name',
  date     DATE NOT NULL         COMMENT 'Start date',
  datef    DATE NOT NULL         COMMENT 'End date',
  lieu     VARCHAR(255)          COMMENT 'Location',
  Nomp     VARCHAR(255)          COMMENT 'Supervisor name',
  etabli   VARCHAR(255)          COMMENT 'School'
);

CREATE TABLE IF NOT EXISTS eval (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  note    DECIMAL(4,2) NOT NULL CHECK (note BETWEEN 0 AND 20),
  user_id INT NULL,
  date    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_eval_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quest (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  text_lequel TEXT,
  text_nom    VARCHAR(255) NOT NULL,
  tel         VARCHAR(20),
  fax         VARCHAR(20),
  email       VARCHAR(255) NOT NULL,
  text_sug    TEXT
);
