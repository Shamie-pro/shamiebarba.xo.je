-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 12, 2026 at 07:57 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `shamie_bantayeskwela`
--

-- --------------------------------------------------------

--
-- Table structure for table `gate_logs`
--

CREATE TABLE `gate_logs` (
  `id` int(11) NOT NULL,
  `pupil_id` int(11) NOT NULL,
  `guard_id` int(11) NOT NULL,
  `log_type` enum('in','out') NOT NULL,
  `log_time` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `gate_logs`
--

INSERT INTO `gate_logs` (`id`, `pupil_id`, `guard_id`, `log_type`, `log_time`, `created_at`) VALUES
(1, 1, 1, 'in', '2026-12-02 07:12:00', '2026-12-03 04:44:30'),
(2, 1, 1, 'out', '2026-12-02 16:02:00', '2026-12-03 04:44:30'),
(3, 2, 1, 'in', '2026-12-02 07:20:00', '2026-12-03 04:44:30'),
(4, 2, 1, 'out', '2026-12-02 16:05:00', '2026-12-03 04:44:30'),
(5, 1, 1, 'in', '2026-12-03 07:10:00', '2026-12-03 04:44:30'),
(6, 1, 1, 'out', '2026-12-03 16:05:00', '2026-12-03 04:44:30'),
(7, 2, 1, 'in', '2026-12-03 07:20:00', '2026-12-03 04:44:30'),
(9, 5, 2, 'in', '2026-12-03 07:05:00', '2026-12-03 04:44:30'),
(10, 6, 2, 'in', '2026-12-03 07:15:00', '2026-12-03 04:44:30'),
(11, 6, 2, 'out', '2026-12-03 15:50:00', '2026-12-03 04:44:30'),
(12, 7, 2, 'in', '2026-12-03 07:30:00', '2026-12-03 04:44:30'),
(13, 9, 2, 'in', '2026-12-03 07:40:00', '2026-12-03 04:44:30'),
(14, 10, 2, 'in', '2026-12-03 07:45:00', '2026-12-03 04:44:30'),
(15, 1, 1, 'in', '2026-12-03 12:45:14', '2026-12-03 04:45:14'),
(16, 6, 1, 'in', '2026-12-03 12:45:17', '2026-12-03 04:45:17'),
(17, 6, 1, 'in', '2026-12-03 12:45:18', '2026-12-03 04:45:18'),
(18, 6, 1, 'in', '2026-12-03 12:45:20', '2026-12-03 04:45:20'),
(19, 6, 1, 'in', '2026-12-03 12:45:21', '2026-12-03 04:45:21'),
(20, 6, 1, 'in', '2026-12-03 12:45:22', '2026-12-03 04:45:22'),
(21, 10, 1, 'out', '2026-12-03 12:45:25', '2026-12-03 04:45:25'),
(22, 5, 1, 'out', '2026-12-03 12:45:29', '2026-12-03 04:45:29'),
(23, 6, 1, 'in', '2026-12-03 12:45:34', '2026-12-03 04:45:34'),
(24, 6, 1, 'in', '2026-12-03 12:45:35', '2026-12-03 04:45:35'),
(25, 6, 1, 'in', '2026-12-03 12:45:37', '2026-12-03 04:45:37'),
(26, 9, 1, 'out', '2026-12-03 12:45:42', '2026-12-03 04:45:42'),
(27, 6, 1, 'in', '2026-12-10 13:51:47', '2026-12-10 05:51:47'),
(28, 11, 1, 'in', '2026-12-10 13:51:50', '2026-12-10 05:51:50'),
(29, 1, 1, 'in', '2026-12-10 13:51:55', '2026-12-10 05:51:55'),
(30, 10, 1, 'in', '2026-12-10 13:51:58', '2026-12-10 05:51:58'),
(31, 5, 1, 'in', '2026-12-10 13:52:00', '2026-12-10 05:52:00'),
(32, 4, 1, 'in', '2026-12-10 13:52:02', '2026-12-10 05:52:02');

-- --------------------------------------------------------

--
-- Table structure for table `guardians`
--

CREATE TABLE `guardians` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `pupil_id` int(11) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `contact_number` varchar(20) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `guardians`
--

INSERT INTO `guardians` (`id`, `user_id`, `pupil_id`, `first_name`, `last_name`, `contact_number`, `email`, `created_at`) VALUES
(1, 5, 1, 'Rosa', 'Dela Cruz', '09171234501', 'rosa.delacruz@example.com', '2026-12-03 04:44:30'),
(2, 5, 6, 'Rosa', 'Dela Cruz', '09171234501', 'rosa.delacruz@example.com', '2026-12-03 04:44:30'),
(3, 6, 2, 'Mario', 'Santos', '09171234502', 'mario.santos@example.com', '2026-12-03 04:44:30'),
(4, 7, 5, 'Elena', 'Garcia', '09171234503', 'elena.garcia@example.com', '2026-12-03 04:44:30');

-- --------------------------------------------------------

--
-- Table structure for table `pupils`
--

CREATE TABLE `pupils` (
  `id` int(11) NOT NULL,
  `pupil_number` varchar(20) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `section` varchar(50) NOT NULL,
  `grade_level` tinyint(3) UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pupils`
--

INSERT INTO `pupils` (`id`, `pupil_number`, `first_name`, `last_name`, `section`, `grade_level`, `created_at`) VALUES
(1, '2026-0001', 'Juan', 'Dela Cruz', '3-Sampaguita', 3, '2026-12-03 04:44:30'),
(2, '2026-0002', 'Maria', 'Santos', '3-Sampaguita', 3, '2026-12-03 04:44:30'),
(4, '2026-0004', 'Ana', 'Lim', '3-Sampaguita', 3, '2026-12-03 04:44:30'),
(5, '2026-0005', 'Carlo', 'Garcia', '4-Rosal', 4, '2026-12-03 04:44:30'),
(6, '2026-0006', 'Bea', 'Dela Cruz', '4-Rosal', 4, '2026-12-03 04:44:30'),
(7, '2026-0007', 'Miguel', 'Ramos', '4-Rosal', 4, '2026-12-03 04:44:30'),
(8, '2026-0008', 'Sofia', 'Mendoza', '4-Rosal', 4, '2026-12-03 04:44:30'),
(9, '2026-0009', 'Luis', 'Navarro', '5-Jasmin', 5, '2026-12-03 04:44:30'),
(10, '2026-0010', 'Mica', 'Flores', '5-Jasmin', 5, '2026-12-03 04:44:30'),
(11, '2026-00023', 'Karl', 'Cortes', '3-sampaguita', 3, '2026-12-03 04:48:36');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `role` enum('guard','teacher','guardian') NOT NULL,
  `section` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password_hash`, `full_name`, `role`, `section`, `created_at`) VALUES
(1, 'guard1', '$2y$10$USWi6aTs5xbfUG5GiEc0zO9pF81RmugCayjiHPxvU4DGgM08E1X1W', 'Rodel Santos', 'guard', NULL, '2026-12-03 04:44:30'),
(2, 'guard2', '$2y$10$1bjtI9Jyt4/vkm8hsNM6duHEfmQvIvi9lBzgIDZlRjXmeMRfoZj.W', 'Nena Villanueva', 'guard', NULL, '2026-12-03 04:44:30'),
(3, 'teacher1', '$2y$10$Or5BRhdqrfYASEUAqX4gMOK1wLI6PUfznRmIxKnGLoE1AuSimzA2S', 'Maria Reyes', 'teacher', '3-Sampaguita', '2026-12-03 04:44:30'),
(4, 'teacher2', '$2y$10$i57DY91JLXV9imSlcP7xXucisc3a2Zfi45Spq43kVruwb3XWg854K', 'Jose Cruz', 'teacher', '4-Rosal', '2026-12-03 04:44:30'),
(5, 'guardian1', '$2y$10$J59SEMC18BGvkeOALqXRu.zla9iai6BuQ/MiVLzWh9AC28HShwleG', 'Rosa Dela Cruz', 'guardian', NULL, '2026-12-03 04:44:30'),
(6, 'guardian2', '$2y$10$umbSjVpt4r/xZzorM6LUAuHkn1O7r/pLOXnjHYuc9vPJ72bdgeVJO', 'Mario Santos', 'guardian', NULL, '2026-12-03 04:44:30'),
(7, 'guardian3', '$2y$10$drMBGEVotWrQZ9mEJUgJEeNYzYlB.yEsC5hdcsXD0q.qw9zEut2H6', 'Elena Garcia', 'guardian', NULL, '2026-12-03 04:44:30');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `gate_logs`
--
ALTER TABLE `gate_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_logs_guard` (`guard_id`),
  ADD KEY `idx_logs_pupil_time` (`pupil_id`,`log_time`);

--
-- Indexes for table `guardians`
--
ALTER TABLE `guardians`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_guardians_user` (`user_id`),
  ADD KEY `fk_guardians_pupil` (`pupil_id`);

--
-- Indexes for table `pupils`
--
ALTER TABLE `pupils`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `pupil_number` (`pupil_number`),
  ADD KEY `idx_pupils_section` (`section`),
  ADD KEY `idx_pupils_name` (`last_name`,`first_name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `gate_logs`
--
ALTER TABLE `gate_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `guardians`
--
ALTER TABLE `guardians`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `pupils`
--
ALTER TABLE `pupils`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `gate_logs`
--
ALTER TABLE `gate_logs`
  ADD CONSTRAINT `fk_logs_guard` FOREIGN KEY (`guard_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_logs_pupil` FOREIGN KEY (`pupil_id`) REFERENCES `pupils` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `guardians`
--
ALTER TABLE `guardians`
  ADD CONSTRAINT `fk_guardians_pupil` FOREIGN KEY (`pupil_id`) REFERENCES `pupils` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_guardians_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
