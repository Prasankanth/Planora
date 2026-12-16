-- Run once in MySQL Workbench (tables are then created automatically by Spring Boot / Hibernate).
CREATE DATABASE IF NOT EXISTS planora CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE planora;
-- Useful queries while learning:
-- SELECT * FROM users;
-- SELECT * FROM subject;
-- SELECT id, original_name, category, LENGTH(extracted_text) AS text_len FROM study_file;
