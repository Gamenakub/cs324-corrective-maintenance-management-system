-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: mariadb:3306
-- Generation Time: Oct 31, 2025 at 09:42 AM
-- Server version: 10.11.14-MariaDB-ubu2204
-- PHP Version: 8.3.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `cmms_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `machine`
--

CREATE TABLE `machine` (
  `machine_id` int(11) NOT NULL,
  `serial_no` varchar(80) NOT NULL,
  `machine_name` varchar(150) NOT NULL,
  `machine_status` varchar(20) NOT NULL DEFAULT 'active',
  `repair_status` varchar(20) NOT NULL DEFAULT 'available for repair',
  `machine_type_id` int(11) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `machine`
--

INSERT INTO `machine` (`machine_id`, `serial_no`, `machine_name`, `machine_status`, `repair_status`, `machine_type_id`, `description`) VALUES
(1, 'MCH-011', 'Lathe Alpha', 'repairing', 'active', 1, 'Main CNC lathe in production line A'),
(2, 'MCH-012', 'Lathe Beta', 'active', 'active', 1, 'Backup CNC lathe for testing'),
(3, 'MCH-013', 'Press Delta', 'inactive', 'available', 2, 'Hydraulic press for metal forming'),
(4, 'MCH-014', 'Mill Bravo', 'active', 'broken', 3, 'High-speed milling machine for small components'),
(5, 'MCH-015', 'Conveyor A', 'active', 'repairing', 4, 'Primary conveyor for packaging line'),
(6, 'MCH-016', 'Injection Pro', 'active', 'repairing', 5, 'Injection molding machine for plastic casings');

-- --------------------------------------------------------

--
-- Table structure for table `machine_part_list`
--

CREATE TABLE `machine_part_list` (
  `machine_type_id` int(11) NOT NULL,
  `part_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `machine_part_list`
--

INSERT INTO `machine_part_list` (`machine_type_id`, `part_id`) VALUES
(1, 1),
(1, 3),
(1, 5),
(5, 2),
(5, 3),
(5, 5),
(5, 7);

-- --------------------------------------------------------

--
-- Table structure for table `machine_req_list`
--

CREATE TABLE `machine_req_list` (
  `machine_id` int(11) NOT NULL,
  `repair_request_id` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `expected_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `machine_req_list`
--

INSERT INTO `machine_req_list` (`machine_id`, `repair_request_id`, `description`, `expected_date`) VALUES
(1, 1, 'give him a fix real quick', '2025-10-31 00:00:00'),
(1, 3, 'AAA', '2025-10-31 00:00:00'),
(1, 5, 'A', '2025-10-31 00:00:00'),
(1, 6, 'aaa', '2025-10-31 00:00:00'),
(2, 2, 'Help Help', '2025-10-31 00:00:00'),
(2, 3, 'BBB', '2025-10-31 00:00:00'),
(5, 2, 'FIX FIX', '2025-10-31 00:00:00'),
(5, 4, 'FIX XIF', '2025-10-31 00:00:00'),
(6, 4, 'XIF FIX', '2025-10-31 00:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `machine_task_list`
--

CREATE TABLE `machine_task_list` (
  `machine_id` int(11) NOT NULL,
  `repair_request_id` int(11) NOT NULL,
  `task_no` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `expected_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `machine_task_list`
--

INSERT INTO `machine_task_list` (`machine_id`, `repair_request_id`, `task_no`, `description`, `expected_date`) VALUES
(1, 1, 1, 'give him a fix real quick', '2025-10-31 00:00:00'),
(1, 3, 4, 'AAA', '2025-10-31 00:00:00'),
(1, 6, 8, 'aaa', '2025-10-31 00:00:00'),
(2, 2, 2, 'Help Help', '2025-10-31 00:00:00'),
(2, 3, 5, 'BBB', '2025-10-31 00:00:00'),
(5, 2, 3, 'FIX FIX', '2025-10-31 00:00:00'),
(5, 4, 6, 'FIX XIF', '2025-10-31 00:00:00'),
(6, 4, 7, 'XIF FIX', '2025-10-31 00:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `machine_type`
--

CREATE TABLE `machine_type` (
  `machine_type_id` int(11) NOT NULL,
  `machine_type` varchar(50) NOT NULL,
  `description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `machine_type`
--

INSERT INTO `machine_type` (`machine_type_id`, `machine_type`, `description`) VALUES
(1, 'CNC Lathe', 'High-precision metal cutting lathe'),
(2, 'Hydraulic Press', 'Used for pressing and forming materials'),
(3, 'Milling Machine', 'Multi-axis milling tool'),
(4, 'Conveyor System', 'Material handling conveyor'),
(5, 'Injection Molding Machine', 'Plastic product manufacturing');

-- --------------------------------------------------------

--
-- Table structure for table `repair_request`
--

CREATE TABLE `repair_request` (
  `repair_request_id` int(11) NOT NULL,
  `request_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `requested_by` varchar(50) NOT NULL,
  `request_to` varchar(50) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'new'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `repair_request`
--

INSERT INTO `repair_request` (`repair_request_id`, `request_date`, `requested_by`, `request_to`, `status`) VALUES
(1, '2025-10-24 16:27:48', 'pm', 'mm', 'in progress'),
(2, '2025-10-25 09:32:37', 'pm', 'mm', 'in progress'),
(3, '2025-10-31 08:07:46', 'pm', 'mm', 'closed'),
(4, '2025-10-25 18:15:32', 'pm', 'mm', 'closed'),
(5, '2025-10-31 09:16:15', 'pm', 'mm', 'accepted'),
(6, '2025-10-27 10:33:43', 'pm', 'mm', 'in progress');

-- --------------------------------------------------------

--
-- Table structure for table `repair_task`
--

CREATE TABLE `repair_task` (
  `task_no` int(11) NOT NULL,
  `repair_request_id` int(11) NOT NULL,
  `technician_id` varchar(50) NOT NULL,
  `task_status` varchar(50) NOT NULL DEFAULT 'assigned',
  `start_date` timestamp NULL DEFAULT NULL,
  `end_date` timestamp NULL DEFAULT NULL,
  `remark` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `repair_task`
--

INSERT INTO `repair_task` (`task_no`, `repair_request_id`, `technician_id`, `task_status`, `start_date`, `end_date`, `remark`) VALUES
(1, 1, 'mt', 'waiting for purchase', '2025-10-24 17:26:57', '2025-10-25 09:14:26', 'good job'),
(2, 2, 'mt', 'done', '2025-10-27 07:19:05', '2025-10-25 09:36:58', NULL),
(3, 2, 'mt', 'waiting for purchase', '2025-10-25 09:37:06', NULL, NULL),
(4, 3, 'mt', 'completed', '2025-10-25 18:07:03', '2025-10-25 18:07:24', 'absolute completely'),
(5, 3, 'mt', 'incompleted', '2025-10-25 18:07:37', '2025-10-25 18:07:49', NULL),
(6, 4, 'mt', 'done', '2025-10-25 18:14:09', '2025-10-25 18:14:20', NULL),
(7, 4, 'mt', 'in progress', '2025-10-25 18:14:59', '2025-10-25 18:15:14', NULL),
(8, 6, 'mt', 'done', '2025-10-27 10:34:34', NULL, 'อะไรก็ไม่รู้');

-- --------------------------------------------------------

--
-- Table structure for table `spare_part`
--

CREATE TABLE `spare_part` (
  `part_id` int(11) NOT NULL,
  `part_name` varchar(150) NOT NULL,
  `unit` varchar(30) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 0,
  `available` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `spare_part`
--

INSERT INTO `spare_part` (`part_id`, `part_name`, `unit`, `quantity`, `available`) VALUES
(1, 'Bearing Set', 'set', 20, 20),
(2, 'Hydraulic Seal', 'pcs', 30, 30),
(3, 'Coolant Pump', 'unit', 2, 20),
(4, 'Conveyor Belt', 'roll', 7, 8),
(5, 'Control Board', 'unit', 3, 3),
(6, 'Milling Cutter', 'pcs', 12, 12),
(7, 'Injection Nozzle', 'pcs', 10, 10);

-- --------------------------------------------------------

--
-- Table structure for table `spare_part_purchase`
--

CREATE TABLE `spare_part_purchase` (
  `purchase_request_id` int(11) NOT NULL,
  `requested_by` varchar(50) NOT NULL,
  `request_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `status` varchar(20) NOT NULL DEFAULT 'new',
  `rejected_reason` text DEFAULT NULL,
  `considered_by` varchar(50) DEFAULT NULL,
  `task_no` int(11) DEFAULT NULL,
  `repair_request_id` int(11) DEFAULT NULL,
  `remark` text DEFAULT NULL,
  `spare_part_request_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `spare_part_purchase`
--

INSERT INTO `spare_part_purchase` (`purchase_request_id`, `requested_by`, `request_date`, `status`, `rejected_reason`, `considered_by`, `task_no`, `repair_request_id`, `remark`, `spare_part_request_id`) VALUES
(4, 'mt', '2025-10-25 09:53:10', 'approved', NULL, 'mm', 3, 2, 'Approved', 19),
(5, 'mt', '2025-10-25 11:21:38', 'approved', NULL, 'mm', 1, 1, 'approved', 20);

-- --------------------------------------------------------

--
-- Table structure for table `spare_part_purchase_list`
--

CREATE TABLE `spare_part_purchase_list` (
  `purchase_request_id` int(11) NOT NULL,
  `part_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `spare_part_purchase_list`
--

INSERT INTO `spare_part_purchase_list` (`purchase_request_id`, `part_id`, `quantity`) VALUES
(4, 5, 2),
(5, 4, 3);

-- --------------------------------------------------------

--
-- Table structure for table `spare_part_request`
--

CREATE TABLE `spare_part_request` (
  `spare_part_request_id` int(11) NOT NULL,
  `request_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `status` varchar(20) NOT NULL DEFAULT 'new',
  `rejected_reason` text DEFAULT NULL,
  `considered_by` varchar(50) DEFAULT NULL,
  `task_no` int(11) DEFAULT NULL,
  `repair_request_id` int(11) DEFAULT NULL,
  `requested_by` varchar(50) NOT NULL,
  `operated_by` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `spare_part_request`
--

INSERT INTO `spare_part_request` (`spare_part_request_id`, `request_date`, `status`, `rejected_reason`, `considered_by`, `task_no`, `repair_request_id`, `requested_by`, `operated_by`) VALUES
(19, '2025-10-25 09:38:26', 'approved', NULL, 'mm', 3, 2, 'mt', NULL),
(20, '2025-10-25 11:21:38', 'approved', NULL, NULL, 1, 1, 'mt', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `spare_part_request_list`
--

CREATE TABLE `spare_part_request_list` (
  `spare_part_request_id` int(11) NOT NULL,
  `part_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `spare_part_request_list`
--

INSERT INTO `spare_part_request_list` (`spare_part_request_id`, `part_id`, `quantity`) VALUES
(19, 5, 5),
(19, 6, 5),
(20, 1, 10),
(20, 4, 10);

-- --------------------------------------------------------

--
-- Table structure for table `status_log`
--

CREATE TABLE `status_log` (
  `log_no` int(11) NOT NULL,
  `task_no` int(11) NOT NULL,
  `repair_request_id` int(11) NOT NULL,
  `status` varchar(50) NOT NULL,
  `datetime` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `note` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `status_log`
--

INSERT INTO `status_log` (`log_no`, `task_no`, `repair_request_id`, `status`, `datetime`, `note`) VALUES
(1, 2, 2, 'completed', '2025-10-25 09:36:58', NULL),
(2, 4, 3, 'completed', '2025-10-25 18:07:24', NULL),
(3, 5, 3, 'completed', '2025-10-25 18:07:49', NULL),
(4, 6, 4, 'completed', '2025-10-25 18:14:20', NULL),
(5, 7, 4, 'completed', '2025-10-25 18:15:14', NULL),
(6, 8, 6, 'repair task-new', '2025-10-27 10:33:43', NULL),
(7, 8, 6, 'repair task-done', '2025-10-31 07:49:16', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `user_id` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(150) NOT NULL,
  `role` varchar(50) NOT NULL,
  `sign_path` varchar(255) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`user_id`, `password`, `name`, `role`, `sign_path`, `status`) VALUES
('mm', '$2a$10$clxZpcoB0Qu4jORpar7OgunHfmuHzBIM3x4Rrw.e3/Opb8jR8FNie', 'maintenance_manager', 'MM', NULL, 'active'),
('mt', '$2a$10$clxZpcoB0Qu4jORpar7OgunHfmuHzBIM3x4Rrw.e3/Opb8jR8FNie', 'maintenance_technician', 'MT', NULL, 'active'),
('pm', '$2a$10$clxZpcoB0Qu4jORpar7OgunHfmuHzBIM3x4Rrw.e3/Opb8jR8FNie', 'production_manager', 'PM', NULL, 'active'),
('st', '$2a$10$clxZpcoB0Qu4jORpar7OgunHfmuHzBIM3x4Rrw.e3/Opb8jR8FNie', 'storage', 'ST', NULL, 'active');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `machine`
--
ALTER TABLE `machine`
  ADD PRIMARY KEY (`machine_id`),
  ADD UNIQUE KEY `serial_no` (`serial_no`),
  ADD KEY `machine_type_id` (`machine_type_id`);

--
-- Indexes for table `machine_part_list`
--
ALTER TABLE `machine_part_list`
  ADD PRIMARY KEY (`machine_type_id`,`part_id`),
  ADD KEY `part_id` (`part_id`);

--
-- Indexes for table `machine_req_list`
--
ALTER TABLE `machine_req_list`
  ADD PRIMARY KEY (`machine_id`,`repair_request_id`),
  ADD KEY `repair_request_id` (`repair_request_id`);

--
-- Indexes for table `machine_task_list`
--
ALTER TABLE `machine_task_list`
  ADD PRIMARY KEY (`machine_id`,`repair_request_id`,`task_no`),
  ADD KEY `task_no` (`task_no`);

--
-- Indexes for table `machine_type`
--
ALTER TABLE `machine_type`
  ADD PRIMARY KEY (`machine_type_id`),
  ADD UNIQUE KEY `machine_type` (`machine_type`);

--
-- Indexes for table `repair_request`
--
ALTER TABLE `repair_request`
  ADD PRIMARY KEY (`repair_request_id`),
  ADD KEY `requested_by` (`requested_by`),
  ADD KEY `request_to` (`request_to`);

--
-- Indexes for table `repair_task`
--
ALTER TABLE `repair_task`
  ADD PRIMARY KEY (`task_no`),
  ADD KEY `repair_request_id` (`repair_request_id`),
  ADD KEY `technician_id` (`technician_id`);

--
-- Indexes for table `spare_part`
--
ALTER TABLE `spare_part`
  ADD PRIMARY KEY (`part_id`);

--
-- Indexes for table `spare_part_purchase`
--
ALTER TABLE `spare_part_purchase`
  ADD PRIMARY KEY (`purchase_request_id`),
  ADD KEY `requested_by` (`requested_by`),
  ADD KEY `considered_by` (`considered_by`),
  ADD KEY `task_no` (`task_no`),
  ADD KEY `repair_request_id` (`repair_request_id`),
  ADD KEY `fk_spare_part_purchase_spare_part_request` (`spare_part_request_id`);

--
-- Indexes for table `spare_part_purchase_list`
--
ALTER TABLE `spare_part_purchase_list`
  ADD PRIMARY KEY (`purchase_request_id`,`part_id`),
  ADD KEY `part_id` (`part_id`);

--
-- Indexes for table `spare_part_request`
--
ALTER TABLE `spare_part_request`
  ADD PRIMARY KEY (`spare_part_request_id`),
  ADD KEY `task_no` (`task_no`),
  ADD KEY `repair_request_id` (`repair_request_id`),
  ADD KEY `requested_by` (`requested_by`),
  ADD KEY `operated_by` (`operated_by`),
  ADD KEY `considered_by` (`considered_by`);

--
-- Indexes for table `spare_part_request_list`
--
ALTER TABLE `spare_part_request_list`
  ADD PRIMARY KEY (`spare_part_request_id`,`part_id`),
  ADD KEY `part_id` (`part_id`);

--
-- Indexes for table `status_log`
--
ALTER TABLE `status_log`
  ADD PRIMARY KEY (`log_no`),
  ADD KEY `task_no` (`task_no`),
  ADD KEY `repair_request_id` (`repair_request_id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `machine`
--
ALTER TABLE `machine`
  MODIFY `machine_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `machine_type`
--
ALTER TABLE `machine_type`
  MODIFY `machine_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `repair_request`
--
ALTER TABLE `repair_request`
  MODIFY `repair_request_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `repair_task`
--
ALTER TABLE `repair_task`
  MODIFY `task_no` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `spare_part`
--
ALTER TABLE `spare_part`
  MODIFY `part_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `spare_part_purchase`
--
ALTER TABLE `spare_part_purchase`
  MODIFY `purchase_request_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `spare_part_request`
--
ALTER TABLE `spare_part_request`
  MODIFY `spare_part_request_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `status_log`
--
ALTER TABLE `status_log`
  MODIFY `log_no` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `machine`
--
ALTER TABLE `machine`
  ADD CONSTRAINT `machine_ibfk_1` FOREIGN KEY (`machine_type_id`) REFERENCES `machine_type` (`machine_type_id`);

--
-- Constraints for table `machine_part_list`
--
ALTER TABLE `machine_part_list`
  ADD CONSTRAINT `machine_part_list_ibfk_1` FOREIGN KEY (`machine_type_id`) REFERENCES `machine_type` (`machine_type_id`),
  ADD CONSTRAINT `machine_part_list_ibfk_2` FOREIGN KEY (`part_id`) REFERENCES `spare_part` (`part_id`);

--
-- Constraints for table `machine_req_list`
--
ALTER TABLE `machine_req_list`
  ADD CONSTRAINT `machine_req_list_ibfk_1` FOREIGN KEY (`repair_request_id`) REFERENCES `repair_request` (`repair_request_id`),
  ADD CONSTRAINT `machine_req_list_ibfk_2` FOREIGN KEY (`machine_id`) REFERENCES `machine` (`machine_id`);

--
-- Constraints for table `machine_task_list`
--
ALTER TABLE `machine_task_list`
  ADD CONSTRAINT `machine_task_list_ibfk_1` FOREIGN KEY (`machine_id`,`repair_request_id`) REFERENCES `machine_req_list` (`machine_id`, `repair_request_id`),
  ADD CONSTRAINT `machine_task_list_ibfk_2` FOREIGN KEY (`task_no`) REFERENCES `repair_task` (`task_no`);

--
-- Constraints for table `repair_request`
--
ALTER TABLE `repair_request`
  ADD CONSTRAINT `repair_request_ibfk_1` FOREIGN KEY (`requested_by`) REFERENCES `user` (`user_id`),
  ADD CONSTRAINT `repair_request_ibfk_2` FOREIGN KEY (`request_to`) REFERENCES `user` (`user_id`);

--
-- Constraints for table `repair_task`
--
ALTER TABLE `repair_task`
  ADD CONSTRAINT `repair_task_ibfk_1` FOREIGN KEY (`repair_request_id`) REFERENCES `repair_request` (`repair_request_id`),
  ADD CONSTRAINT `repair_task_ibfk_2` FOREIGN KEY (`technician_id`) REFERENCES `user` (`user_id`);

--
-- Constraints for table `spare_part_purchase`
--
ALTER TABLE `spare_part_purchase`
  ADD CONSTRAINT `fk_spare_part_purchase_spare_part_request` FOREIGN KEY (`spare_part_request_id`) REFERENCES `spare_part_request` (`spare_part_request_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `spare_part_purchase_ibfk_1` FOREIGN KEY (`requested_by`) REFERENCES `user` (`user_id`),
  ADD CONSTRAINT `spare_part_purchase_ibfk_2` FOREIGN KEY (`considered_by`) REFERENCES `user` (`user_id`),
  ADD CONSTRAINT `spare_part_purchase_ibfk_3` FOREIGN KEY (`task_no`) REFERENCES `repair_task` (`task_no`),
  ADD CONSTRAINT `spare_part_purchase_ibfk_4` FOREIGN KEY (`repair_request_id`) REFERENCES `repair_request` (`repair_request_id`);

--
-- Constraints for table `spare_part_purchase_list`
--
ALTER TABLE `spare_part_purchase_list`
  ADD CONSTRAINT `spare_part_purchase_list_ibfk_1` FOREIGN KEY (`purchase_request_id`) REFERENCES `spare_part_purchase` (`purchase_request_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `spare_part_purchase_list_ibfk_2` FOREIGN KEY (`part_id`) REFERENCES `spare_part` (`part_id`);

--
-- Constraints for table `spare_part_request`
--
ALTER TABLE `spare_part_request`
  ADD CONSTRAINT `spare_part_request_ibfk_1` FOREIGN KEY (`task_no`) REFERENCES `repair_task` (`task_no`),
  ADD CONSTRAINT `spare_part_request_ibfk_2` FOREIGN KEY (`repair_request_id`) REFERENCES `repair_request` (`repair_request_id`),
  ADD CONSTRAINT `spare_part_request_ibfk_3` FOREIGN KEY (`requested_by`) REFERENCES `user` (`user_id`),
  ADD CONSTRAINT `spare_part_request_ibfk_4` FOREIGN KEY (`operated_by`) REFERENCES `user` (`user_id`),
  ADD CONSTRAINT `spare_part_request_ibfk_5` FOREIGN KEY (`considered_by`) REFERENCES `user` (`user_id`);

--
-- Constraints for table `spare_part_request_list`
--
ALTER TABLE `spare_part_request_list`
  ADD CONSTRAINT `spare_part_request_list_ibfk_1` FOREIGN KEY (`spare_part_request_id`) REFERENCES `spare_part_request` (`spare_part_request_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `spare_part_request_list_ibfk_2` FOREIGN KEY (`part_id`) REFERENCES `spare_part` (`part_id`);

--
-- Constraints for table `status_log`
--
ALTER TABLE `status_log`
  ADD CONSTRAINT `status_log_ibfk_1` FOREIGN KEY (`task_no`) REFERENCES `repair_task` (`task_no`),
  ADD CONSTRAINT `status_log_ibfk_2` FOREIGN KEY (`repair_request_id`) REFERENCES `repair_request` (`repair_request_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
