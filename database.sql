-- BantayEskwela: Pupil Entry and Exit Log  (Activity #3)
-- Import in phpMyAdmin into YOUR OWN database (example: shamie_bantayeskwela).
-- Safe to import more than once: the tables are dropped and rebuilt each time.
-- Do NOT add CREATE DATABASE or USE lines; the server picks the database for you.
--
-- DEMO LOGINS (passwords are stored as bcrypt hashes, never as plain text)
--   guard1 / guard2          password: guard@123      (role: guard)
--   teacher1 (3-Sampaguita)  password: teacher@123    (role: teacher)
--   teacher2 (4-Rosal)       password: teacher@123    (role: teacher)
--   guardian1 (Juan #1 + Bea #6), guardian2 (Maria #2), guardian3 (Carlo #5)
--                            password: guardian@123   (role: guardian)

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS gate_logs;
DROP TABLE IF EXISTS guardians;
DROP TABLE IF EXISTS pupils;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------- users: one login per guard, teacher or guardian ----------
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(150) NOT NULL,
  role          ENUM('guard','teacher','guardian') NOT NULL,
  section       VARCHAR(50)  NULL,              -- teachers only: the section they handle
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- pupils ----------
CREATE TABLE pupils (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  pupil_number VARCHAR(20)  NOT NULL UNIQUE,
  first_name   VARCHAR(100) NOT NULL,
  last_name    VARCHAR(100) NOT NULL,
  section      VARCHAR(50)  NOT NULL,
  grade_level  TINYINT UNSIGNED NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pupils_section (section),
  INDEX idx_pupils_name (last_name, first_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- guardians (linked to a pupil, and optionally to a login) ----------
CREATE TABLE guardians (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NULL,                       -- the guardian's login (NULL = no login yet)
  pupil_id       INT NOT NULL,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  contact_number VARCHAR(20)  NOT NULL,
  email          VARCHAR(150) NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_guardians_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE SET NULL,
  CONSTRAINT fk_guardians_pupil FOREIGN KEY (pupil_id) REFERENCES pupils(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- gate_logs: every entry (in) and exit (out) ----------
CREATE TABLE gate_logs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  pupil_id   INT NOT NULL,
  guard_id   INT NOT NULL,                       -- the guard who recorded it
  log_type   ENUM('in','out') NOT NULL,
  log_time   DATETIME NOT NULL,                  -- always the SERVER's time (set in PHP/MySQL, not by the client)
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_pupil FOREIGN KEY (pupil_id) REFERENCES pupils(id) ON DELETE CASCADE,
  CONSTRAINT fk_logs_guard FOREIGN KEY (guard_id) REFERENCES users(id),
  INDEX idx_logs_pupil_time (pupil_id, log_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- SAMPLE DATA ----------
INSERT INTO users (username, password_hash, full_name, role, section) VALUES
  ('guard1', '$2y$10$USWi6aTs5xbfUG5GiEc0zO9pF81RmugCayjiHPxvU4DGgM08E1X1W', 'Rodel Santos', 'guard', NULL),
  ('guard2', '$2y$10$1bjtI9Jyt4/vkm8hsNM6duHEfmQvIvi9lBzgIDZlRjXmeMRfoZj.W', 'Nena Villanueva', 'guard', NULL),
  ('teacher1', '$2y$10$Or5BRhdqrfYASEUAqX4gMOK1wLI6PUfznRmIxKnGLoE1AuSimzA2S', 'Maria Reyes', 'teacher', '3-Sampaguita'),
  ('teacher2', '$2y$10$i57DY91JLXV9imSlcP7xXucisc3a2Zfi45Spq43kVruwb3XWg854K', 'Jose Cruz', 'teacher', '4-Rosal'),
  ('guardian1', '$2y$10$J59SEMC18BGvkeOALqXRu.zla9iai6BuQ/MiVLzWh9AC28HShwleG', 'Rosa Dela Cruz', 'guardian', NULL),
  ('guardian2', '$2y$10$umbSjVpt4r/xZzorM6LUAuHkn1O7r/pLOXnjHYuc9vPJ72bdgeVJO', 'Mario Santos', 'guardian', NULL),
  ('guardian3', '$2y$10$drMBGEVotWrQZ9mEJUgJEeNYzYlB.yEsC5hdcsXD0q.qw9zEut2H6', 'Elena Garcia', 'guardian', NULL);

INSERT INTO pupils (pupil_number, first_name, last_name, section, grade_level) VALUES
  ('2026-0001', 'Juan',   'Dela Cruz', '3-Sampaguita', 3),
  ('2026-0002', 'Maria',  'Santos',    '3-Sampaguita', 3),
  ('2026-0003', 'Pedro',  'Reyes',     '3-Sampaguita', 3),
  ('2026-0004', 'Ana',    'Lim',       '3-Sampaguita', 3),
  ('2026-0005', 'Carlo',  'Garcia',    '4-Rosal',      4),
  ('2026-0006', 'Bea',    'Dela Cruz', '4-Rosal',      4),
  ('2026-0007', 'Miguel', 'Ramos',     '4-Rosal',      4),
  ('2026-0008', 'Sofia',  'Mendoza',   '4-Rosal',      4),
  ('2026-0009', 'Luis',   'Navarro',   '5-Jasmin',     5),
  ('2026-0010', 'Mica',   'Flores',    '5-Jasmin',     5);

-- guardian1 (user 5) has TWO children: Juan (1) and Bea (6). Pedro's mother has no login yet.
INSERT INTO guardians (user_id, pupil_id, first_name, last_name, contact_number, email) VALUES
  (5,    1, 'Rosa',   'Dela Cruz', '09171234501', 'rosa.delacruz@example.com'),
  (5,    6, 'Rosa',   'Dela Cruz', '09171234501', 'rosa.delacruz@example.com'),
  (6,    2, 'Mario',  'Santos',    '09171234502', 'mario.santos@example.com'),
  (7,    5, 'Elena',  'Garcia',    '09171234503', 'elena.garcia@example.com'),
  (NULL, 3, 'Teresa', 'Reyes',     '09171234504', NULL);

-- Gate logs. Times are built from today's date, so "today" always has data after you import.
-- Yesterday (for the ?date= filter test):
INSERT INTO gate_logs (pupil_id, guard_id, log_type, log_time) VALUES
  (1, 1, 'in',  TIMESTAMP(CURDATE() - INTERVAL 1 DAY, '07:12:00')),
  (1, 1, 'out', TIMESTAMP(CURDATE() - INTERVAL 1 DAY, '16:02:00')),
  (2, 1, 'in',  TIMESTAMP(CURDATE() - INTERVAL 1 DAY, '07:20:00')),
  (2, 1, 'out', TIMESTAMP(CURDATE() - INTERVAL 1 DAY, '16:05:00'));

-- Today:
--   Juan (1) and Bea (6) have IN and OUT -> status "left"
--   Maria (2), Pedro (3), Carlo (5), Miguel (7), Luis (9), Mica (10) are IN only -> status "inside"
--   Ana (4) and Sofia (8) have no log yet -> "not_arrived"
INSERT INTO gate_logs (pupil_id, guard_id, log_type, log_time) VALUES
  (1,  1, 'in',  TIMESTAMP(CURDATE(), '07:10:00')),
  (1,  1, 'out', TIMESTAMP(CURDATE(), '16:05:00')),
  (2,  1, 'in',  TIMESTAMP(CURDATE(), '07:20:00')),
  (3,  1, 'in',  TIMESTAMP(CURDATE(), '07:25:00')),
  (5,  2, 'in',  TIMESTAMP(CURDATE(), '07:05:00')),
  (6,  2, 'in',  TIMESTAMP(CURDATE(), '07:15:00')),
  (6,  2, 'out', TIMESTAMP(CURDATE(), '15:50:00')),
  (7,  2, 'in',  TIMESTAMP(CURDATE(), '07:30:00')),
  (9,  2, 'in',  TIMESTAMP(CURDATE(), '07:40:00')),
  (10, 2, 'in',  TIMESTAMP(CURDATE(), '07:45:00'));

-- HOW THE SAMPLE DATA TESTS THE RULES (PASS / FAIL)
--   POST gate log: Maria (2) 'out'  -> PASS (she is inside)      | Maria (2) 'in'  -> FAIL 409 (already inside)
--   POST gate log: Ana (4)   'in'   -> PASS (no log today)       | Ana (4)   'out' -> FAIL 409 (never entered)
--   teacher1 views pupil 1 -> PASS (own section)                 | teacher1 views pupil 5 -> FAIL 403
--   guardian1 views pupil 6 -> PASS (own child)                  | guardian1 views pupil 2 -> FAIL 403
--   Still inside, teacher1 (3-Sampaguita): Maria and Pedro (after the dismissal cut-off)
