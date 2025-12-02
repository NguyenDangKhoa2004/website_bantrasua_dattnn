-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Nov 18, 2025 at 06:53 PM
-- Server version: 8.3.0
-- PHP Version: 8.2.18

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_trasua`
--

-- --------------------------------------------------------

--
-- Table structure for table `chitietdonhang`
--

DROP TABLE IF EXISTS `chitietdonhang`;
CREATE TABLE IF NOT EXISTS `chitietdonhang` (
  `chitiet_id` int NOT NULL AUTO_INCREMENT,
  `donhang_id` int NOT NULL,
  `douong_id` int NOT NULL,
  `so_luong` int NOT NULL DEFAULT '1',
  `don_gia` int NOT NULL COMMENT 'Giá của 1 món (đã tính topping, size...)',
  PRIMARY KEY (`chitiet_id`),
  KEY `fk_ctdh_donhang_idx` (`donhang_id`),
  KEY `fk_ctdh_douong_idx` (`douong_id`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `chitietdonhang`
--

INSERT INTO `chitietdonhang` (`chitiet_id`, `donhang_id`, `douong_id`, `so_luong`, `don_gia`) VALUES
(1, 1, 7, 1, 35000),
(2, 1, 5, 1, 35000),
(3, 2, 5, 1, 35000),
(4, 3, 7, 1, 35000),
(5, 4, 5, 1, 35000),
(6, 5, 6, 1, 35000),
(7, 6, 5, 1, 35000),
(8, 6, 7, 1, 35000),
(9, 7, 5, 2, 35000),
(10, 8, 5, 8, 35000),
(11, 8, 3, 2, 35000),
(12, 9, 3, 1, 35000),
(13, 10, 3, 2, 35000),
(14, 11, 3, 2, 35000),
(15, 12, 5, 2, 35000),
(16, 13, 6, 2, 35000),
(17, 14, 1, 1, 25500),
(18, 15, 11, 2, 350),
(19, 16, 1, 2, 25500),
(20, 17, 7, 1, 35000),
(21, 18, 20, 1, 508),
(22, 19, 20, 3, 508),
(23, 19, 19, 2, 350),
(26, 21, 1, 1, 0),
(27, 22, 1, 1, 0),
(28, 22, 20, 1, 0),
(29, 23, 1, 1, 25500),
(30, 23, 20, 1, 508),
(31, 24, 20, 1, 5508),
(32, 25, 20, 1, 5508),
(33, 26, 20, 2, 5508);

-- --------------------------------------------------------

--
-- Table structure for table `chitietdonhang_tuychon`
--

DROP TABLE IF EXISTS `chitietdonhang_tuychon`;
CREATE TABLE IF NOT EXISTS `chitietdonhang_tuychon` (
  `chitiet_id` int NOT NULL,
  `tuychon_id` int NOT NULL,
  PRIMARY KEY (`chitiet_id`,`tuychon_id`),
  KEY `fk_link_tuychon_idx` (`tuychon_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `chitietdonhang_tuychon`
--

INSERT INTO `chitietdonhang_tuychon` (`chitiet_id`, `tuychon_id`) VALUES
(30, 1),
(31, 2),
(32, 2),
(33, 2),
(30, 5),
(31, 5),
(32, 5),
(33, 5);

-- --------------------------------------------------------

--
-- Table structure for table `chitietgiohang`
--

DROP TABLE IF EXISTS `chitietgiohang`;
CREATE TABLE IF NOT EXISTS `chitietgiohang` (
  `chitiet_giohang_id` int NOT NULL AUTO_INCREMENT,
  `giohang_id` int NOT NULL,
  `douong_id` int NOT NULL,
  `so_luong` int NOT NULL DEFAULT '1',
  `gia_luu_tru` int NOT NULL COMMENT 'Giá 1 món đã tính tùy chọn',
  PRIMARY KEY (`chitiet_giohang_id`),
  KEY `fk_ctgh_giohang_idx` (`giohang_id`),
  KEY `fk_ctgh_douong_idx` (`douong_id`)
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `chitietgiohang`
--

INSERT INTO `chitietgiohang` (`chitiet_giohang_id`, `giohang_id`, `douong_id`, `so_luong`, `gia_luu_tru`) VALUES
(14, 9, 6, 1, 35000),
(15, 10, 3, 1, 35000),
(16, 10, 6, 1, 35000),
(17, 10, 5, 1, 35000),
(18, 10, 6, 1, 35000),
(19, 12, 5, 1, 35000),
(20, 11, 5, 1, 35000),
(21, 11, 3, 1, 35000),
(29, 14, 5, 1, 35000),
(30, 14, 5, 1, 35000),
(35, 17, 5, 1, 35000),
(54, 39, 3, 1, 35000),
(59, 47, 1, 1, 25500),
(64, 49, 7, 1, 35000),
(66, 51, 20, 3, 508),
(68, 51, 19, 1, 350),
(69, 51, 19, 1, 15350),
(72, 51, 19, 1, 20350),
(73, 52, 20, 3, 508),
(74, 52, 19, 1, 350),
(75, 52, 19, 1, 15350),
(76, 52, 19, 1, 20350),
(77, 53, 1, 1, 25500),
(78, 53, 20, 1, 508);

-- --------------------------------------------------------

--
-- Table structure for table `chitietgiohang_tuychon`
--

DROP TABLE IF EXISTS `chitietgiohang_tuychon`;
CREATE TABLE IF NOT EXISTS `chitietgiohang_tuychon` (
  `chitiet_giohang_id` int NOT NULL,
  `tuychon_id` int NOT NULL,
  PRIMARY KEY (`chitiet_giohang_id`,`tuychon_id`),
  KEY `fk_link_ctgh_tuychon_idx` (`tuychon_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `chitietgiohang_tuychon`
--

INSERT INTO `chitietgiohang_tuychon` (`chitiet_giohang_id`, `tuychon_id`) VALUES
(78, 1),
(72, 2),
(69, 3),
(72, 5),
(78, 5),
(69, 7),
(69, 9),
(72, 9),
(72, 11);

-- --------------------------------------------------------

--
-- Table structure for table `danhmuc`
--

DROP TABLE IF EXISTS `danhmuc`;
CREATE TABLE IF NOT EXISTS `danhmuc` (
  `danhmuc_id` int NOT NULL AUTO_INCREMENT,
  `ten_danhmuc` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`danhmuc_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `danhmuc`
--

INSERT INTO `danhmuc` (`danhmuc_id`, `ten_danhmuc`) VALUES
(1, 'Trà sữa truyền thống'),
(2, 'Trà sữa trái cây'),
(3, 'Trà sữa kem cheese'),
(4, 'Trà sữa trái cây');

-- --------------------------------------------------------

--
-- Table structure for table `donhang`
--

DROP TABLE IF EXISTS `donhang`;
CREATE TABLE IF NOT EXISTS `donhang` (
  `donhang_id` int NOT NULL AUTO_INCREMENT,
  `khachhang_id` int DEFAULT NULL COMMENT 'NULL nếu là khách vãng lai',
  `ngay_dat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `tong_tien` int NOT NULL,
  `ten_nguoi_nhan` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `dia_chi_giao` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sdt_giao` varchar(15) NOT NULL,
  `trang_thai` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Chờ xác nhận',
  `phuong_thuc_thanh_toan` varchar(50) DEFAULT 'Tiền mặt',
  PRIMARY KEY (`donhang_id`),
  KEY `fk_donhang_khachhang_idx` (`khachhang_id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `donhang`
--

INSERT INTO `donhang` (`donhang_id`, `khachhang_id`, `ngay_dat`, `tong_tien`, `ten_nguoi_nhan`, `dia_chi_giao`, `sdt_giao`, `trang_thai`, `phuong_thuc_thanh_toan`) VALUES
(1, NULL, '2025-11-14 16:24:55', 70000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(2, NULL, '2025-11-14 16:27:09', 35000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(3, NULL, '2025-11-14 16:29:52', 35000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(4, NULL, '2025-11-14 16:31:52', 35000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(5, NULL, '2025-11-14 16:35:16', 35000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(6, 1, '2025-11-14 17:24:53', 70000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(7, NULL, '2025-11-15 12:23:28', 70000, 'xdzfxghn', 'adfsgdh', '0987654', 'Chờ xác nhận', 'Tiền mặt'),
(8, 1, '2025-11-15 12:54:36', 350000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(9, NULL, '2025-11-15 13:17:39', 35000, 'dfdgh', '12345678', '0987654', 'Đang giao', 'Tiền mặt'),
(10, 1, '2025-11-15 13:18:05', 70000, 'ton', 'tesst', '0387646729', 'Đang xử lý', 'Tiền mặt'),
(11, 1, '2025-11-15 13:36:06', 70000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(12, 1, '2025-11-15 13:38:03', 70000, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(13, 1, '2025-11-15 13:59:55', 70000, 'ton', 'tesst', '0387646729', 'Đang xử lý', 'Tiền mặt'),
(14, NULL, '2025-11-17 09:40:20', 25500, 'dfgh', 'dfgfhg', '098765', 'Chờ xác nhận', 'Tiền mặt'),
(15, 1, '2025-11-17 09:41:12', 700, 'ton', 'tesst', '0387646729', 'Chờ xác nhận', 'Tiền mặt'),
(16, 1, '2025-11-17 15:54:09', 51000, 'ton', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt'),
(17, NULL, '2025-11-17 16:03:38', 35000, 'qưedrfg', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt'),
(18, NULL, '2025-11-17 23:33:18', 508, 'sdsds', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt'),
(19, NULL, '2025-11-17 23:52:06', 2224, 'tontest', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt'),
(21, NULL, '2025-11-18 21:39:02', 0, 'sfsdgds', 'vfdbdf', '078089', 'Chờ xác nhận', 'Tiền mặt'),
(22, NULL, '2025-11-18 21:59:48', 0, 'testpay', 'xcvxcbgfd', '07543567438', 'Chờ xác nhận', 'Tiền mặt'),
(23, NULL, '2025-11-18 22:05:32', 26008, 'dscvđcsd', 'fgfdg', '645645', 'Chờ xác nhận', 'Tiền mặt'),
(24, 1, '2025-11-18 22:07:13', 10508, 'ton', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt'),
(25, 1, '2025-11-18 22:34:47', 10508, 'ton', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt'),
(26, 1, '2025-11-19 00:48:21', 21016, 'ton', 'tesst', '0387646725', 'Chờ xác nhận', 'Tiền mặt');

-- --------------------------------------------------------

--
-- Table structure for table `douong`
--

DROP TABLE IF EXISTS `douong`;
CREATE TABLE IF NOT EXISTS `douong` (
  `douong_id` int NOT NULL AUTO_INCREMENT,
  `danhmuc_id` int NOT NULL,
  `ten_douong` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mota` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `gia_goc` int NOT NULL COMMENT 'Giá cơ bản (size M)',
  `hinh_anh` varchar(255) DEFAULT NULL,
  `trang_thai` tinyint(1) NOT NULL DEFAULT '1' COMMENT '1=Còn hàng, 0=Hết hàng',
  PRIMARY KEY (`douong_id`),
  KEY `fk_douong_danhmuc_idx` (`danhmuc_id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `douong`
--

INSERT INTO `douong` (`douong_id`, `danhmuc_id`, `ten_douong`, `mota`, `gia_goc`, `hinh_anh`, `trang_thai`) VALUES
(1, 1, 'Trà Sữa Truyền Thống Trứng', 'Ngon, béo, thơm mùi trà', 25500, 'prod_691986bd9bf088.10721247.PNG', 1),
(2, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, NULL, 1),
(3, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(4, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(5, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(6, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(7, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(8, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(9, 3, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg\r\n', 1),
(10, 1, 'Trà Sữa Truyền Thống', 'Ngon, béo, thơm mùi trà', 35000, 'prod_6916c354827855.06454611.jpg', 1),
(11, 1, 'sdfgh', 'ưadsfghjmk', 350, 'prod_69197c7c259719.17520526.png', 1),
(12, 1, 'sdfrdgtfh', 'sdfdgtfhygjuk', 350, 'prod_69197d5444c906.23333180.png', 1),
(13, 1, 'sdfrdgtfh', 'sdfdgtfhygjuk', 350, 'prod_69197e2457c720.91983757.png', 1),
(14, 1, 'ưertyu', 'fesrdgthyjuki', 350, 'prod_69197e36a63886.54600672.png', 1),
(15, 1, 'Trà Sữa khoai môn', 'Ngon, béo, thơm mùi trà', 35000, 'prod_69197e826e0d53.75257850.jpg', 1),
(16, 1, 'sdfgthyjh', 'sưadesfdgt', 350, 'prod_69197fae0c1415.10671530.png', 1),
(17, 3, 'TS đường đen', 'sdfgbngfds', 350, 'prod_691adafddac004.30837886.png', 1),
(18, 3, 'test11173', 'dfgdfsf', 350, 'prod_691b3f220d3e05.46580137.png', 1),
(19, 3, 'test11173', 'dfgdfsf', 350, 'prod_691b40e64af638.41476156.png', 1),
(20, 1, 'test', 'sưdefrg', 508, 'prod_691b4641e90514.68157316.jpg', 1);

-- --------------------------------------------------------

--
-- Table structure for table `douong_nhomtuychon`
--

DROP TABLE IF EXISTS `douong_nhomtuychon`;
CREATE TABLE IF NOT EXISTS `douong_nhomtuychon` (
  `douong_id` int NOT NULL,
  `nhom_id` int NOT NULL,
  PRIMARY KEY (`douong_id`,`nhom_id`),
  KEY `fk_link_nhom_idx` (`nhom_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `douong_nhomtuychon`
--

INSERT INTO `douong_nhomtuychon` (`douong_id`, `nhom_id`) VALUES
(19, 2),
(20, 2),
(19, 3),
(20, 3),
(19, 4);

-- --------------------------------------------------------

--
-- Table structure for table `giohang`
--

DROP TABLE IF EXISTS `giohang`;
CREATE TABLE IF NOT EXISTS `giohang` (
  `giohang_id` int NOT NULL AUTO_INCREMENT,
  `khachhang_id` int DEFAULT NULL,
  `session_id` varchar(100) DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`giohang_id`),
  UNIQUE KEY `khachhang_id_UNIQUE` (`khachhang_id`),
  UNIQUE KEY `session_id_UNIQUE` (`session_id`),
  KEY `fk_giohang_khachhang_idx` (`khachhang_id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `giohang`
--

INSERT INTO `giohang` (`giohang_id`, `khachhang_id`, `session_id`, `ngay_tao`, `ngay_cap_nhat`) VALUES
(9, NULL, 'lp33pofce55gbvsvlo2l0850ed', '2025-11-14 17:23:40', '2025-11-14 17:23:40'),
(10, NULL, 'hvbvho2optfsj1r8fl0aps5mdf', '2025-11-15 09:31:55', '2025-11-15 09:31:55'),
(11, NULL, 'af0clc5do84eibifihlv5a6bm8', '2025-11-15 10:15:04', '2025-11-15 10:15:04'),
(12, NULL, 'gd635p0q5d09p23g4qevr2f8ec', '2025-11-15 10:17:07', '2025-11-15 10:17:07'),
(13, NULL, 'sess_ilscu7dg2', '2025-11-15 10:24:21', '2025-11-15 10:24:21'),
(14, NULL, 'l5p49rc6t30httmsg0dpolhd9k', '2025-11-15 10:43:48', '2025-11-15 10:43:48'),
(15, NULL, 'sess_3uc7c6hhz', '2025-11-15 10:50:04', '2025-11-15 10:50:04'),
(16, NULL, 'sess_q4zk12qdb', '2025-11-15 10:54:47', '2025-11-15 10:54:47'),
(17, NULL, 'sess_y4e2y0di6', '2025-11-15 10:59:16', '2025-11-15 10:59:16'),
(18, NULL, 'undefined', '2025-11-15 11:09:21', '2025-11-15 11:09:21'),
(19, NULL, '[object Object]', '2025-11-15 11:15:47', '2025-11-15 11:15:47'),
(20, NULL, 'null', '2025-11-15 11:19:20', '2025-11-15 11:19:20'),
(21, NULL, 'mqitikk4qetdoqisdca1nt3n96', '2025-11-15 11:26:01', '2025-11-15 11:26:01'),
(37, NULL, NULL, '2025-11-15 12:49:25', '2025-11-15 12:49:25'),
(38, NULL, NULL, '2025-11-15 12:49:25', '2025-11-15 12:49:25'),
(39, NULL, 'sess_3l8olj21z', '2025-11-15 12:58:47', '2025-11-15 12:58:47'),
(40, NULL, 'bn4m5rov3n3lmfj068kdp3gdpk', '2025-11-15 13:17:39', '2025-11-15 13:17:39'),
(41, NULL, NULL, '2025-11-16 16:14:26', '2025-11-16 16:14:26'),
(42, NULL, NULL, '2025-11-16 16:14:26', '2025-11-16 16:14:26'),
(43, NULL, NULL, '2025-11-16 16:15:44', '2025-11-16 16:15:44'),
(44, NULL, NULL, '2025-11-16 16:15:44', '2025-11-16 16:15:44'),
(45, NULL, NULL, '2025-11-16 16:20:23', '2025-11-16 16:20:23'),
(46, NULL, NULL, '2025-11-16 16:20:23', '2025-11-16 16:20:23'),
(47, NULL, 'sess_324brppcw', '2025-11-17 09:40:04', '2025-11-17 09:40:04'),
(48, NULL, 'jpl33emtqtua0d6ml85t21gjcp', '2025-11-17 09:40:20', '2025-11-17 09:40:20'),
(49, NULL, 'sess_p9yjlmx0o', '2025-11-17 16:03:28', '2025-11-17 16:03:28'),
(50, NULL, 'hgsd2sq8bk8j3emm11h8g5mdof', '2025-11-17 16:03:38', '2025-11-17 16:03:38'),
(51, NULL, 'sess_8ijb8157g', '2025-11-17 23:32:58', '2025-11-17 23:32:58'),
(52, NULL, 'hlb6i82s94tbsludjdljaaov99', '2025-11-17 23:33:18', '2025-11-17 23:33:18'),
(53, NULL, 'sess_cgla4xau2', '2025-11-18 20:45:34', '2025-11-18 20:45:34'),
(54, NULL, '23i3767no9egumcejrm03rbcfj', '2025-11-18 20:46:18', '2025-11-18 20:46:18'),
(55, NULL, NULL, '2025-11-18 22:06:55', '2025-11-18 22:06:55'),
(56, 1, NULL, '2025-11-19 00:48:43', '2025-11-19 00:48:43');

-- --------------------------------------------------------

--
-- Table structure for table `khachhang`
--

DROP TABLE IF EXISTS `khachhang`;
CREATE TABLE IF NOT EXISTS `khachhang` (
  `khachhang_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(100) NOT NULL,
  `matkhau` varchar(255) NOT NULL,
  `tenkh` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `dienthoai` varchar(15) DEFAULT NULL,
  `diachi` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`khachhang_id`),
  UNIQUE KEY `email_UNIQUE` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `khachhang`
--

INSERT INTO `khachhang` (`khachhang_id`, `email`, `matkhau`, `tenkh`, `dienthoai`, `diachi`) VALUES
(1, 'ton@gmail.com', '$2y$10$F9InTE8EMC5iaqt/FhcHMOzAYyp2VF8lilSqQgYAYNoLS20IJ18LO', 'ton', '0387646725', 'tesst');

-- --------------------------------------------------------

--
-- Table structure for table `nhomtuychon`
--

DROP TABLE IF EXISTS `nhomtuychon`;
CREATE TABLE IF NOT EXISTS `nhomtuychon` (
  `nhom_id` int NOT NULL AUTO_INCREMENT,
  `ten_nhom` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Vd: Size, Mức Đường, Topping',
  `loai_chon` enum('single','multiple') NOT NULL DEFAULT 'single' COMMENT 'single: chọn 1, multiple: chọn nhiều',
  PRIMARY KEY (`nhom_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `nhomtuychon`
--

INSERT INTO `nhomtuychon` (`nhom_id`, `ten_nhom`, `loai_chon`) VALUES
(2, 'Size', 'single'),
(3, 'Mức Đường', 'single'),
(4, 'Topping', 'multiple');

-- --------------------------------------------------------

--
-- Table structure for table `quantri`
--

DROP TABLE IF EXISTS `quantri`;
CREATE TABLE IF NOT EXISTS `quantri` (
  `admin_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `matkhau` varchar(255) NOT NULL,
  `hoten` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `quyen` int NOT NULL DEFAULT '2' COMMENT '1: Super Admin, 2: Nhân viên',
  PRIMARY KEY (`admin_id`),
  UNIQUE KEY `username_UNIQUE` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `quantri`
--

INSERT INTO `quantri` (`admin_id`, `username`, `matkhau`, `hoten`, `quyen`) VALUES
(1, 'superadmin', '$2b$10$LuBph9mb/gAg5iaS8Y1yB.LJqUNdmMwTYm4HDJfFOfsTZcaDn12yO', 'Super Admin', 1);

-- --------------------------------------------------------

--
-- Table structure for table `tuychon`
--

DROP TABLE IF EXISTS `tuychon`;
CREATE TABLE IF NOT EXISTS `tuychon` (
  `tuychon_id` int NOT NULL AUTO_INCREMENT,
  `nhom_id` int NOT NULL,
  `ten_tuychon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Vd: 70% Đường, Size L, Trân Châu',
  `gia_them` int NOT NULL DEFAULT '0' COMMENT 'Giá cộng thêm',
  PRIMARY KEY (`tuychon_id`),
  KEY `fk_tuychon_nhom_idx` (`nhom_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tuychon`
--

INSERT INTO `tuychon` (`tuychon_id`, `nhom_id`, `ten_tuychon`, `gia_them`) VALUES
(1, 2, 'Small', 0),
(2, 2, 'Medium', 5000),
(3, 2, 'Large', 10000),
(4, 3, 'Không đường', 0),
(5, 3, 'Ít đường', 0),
(6, 3, 'Vừa', 0),
(7, 3, 'Ngọt', 0),
(8, 4, 'Trân châu', 5000),
(9, 4, 'Thạch', 5000),
(10, 4, 'Pudding', 7000),
(11, 4, 'Kem cheese', 10000);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `chitietdonhang`
--
ALTER TABLE `chitietdonhang`
  ADD CONSTRAINT `fk_ctdh_donhang` FOREIGN KEY (`donhang_id`) REFERENCES `donhang` (`donhang_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ctdh_douong` FOREIGN KEY (`douong_id`) REFERENCES `douong` (`douong_id`) ON UPDATE CASCADE;

--
-- Constraints for table `chitietdonhang_tuychon`
--
ALTER TABLE `chitietdonhang_tuychon`
  ADD CONSTRAINT `fk_link_chitiet` FOREIGN KEY (`chitiet_id`) REFERENCES `chitietdonhang` (`chitiet_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_link_tuychon` FOREIGN KEY (`tuychon_id`) REFERENCES `tuychon` (`tuychon_id`) ON UPDATE CASCADE;

--
-- Constraints for table `chitietgiohang`
--
ALTER TABLE `chitietgiohang`
  ADD CONSTRAINT `fk_ctgh_douong` FOREIGN KEY (`douong_id`) REFERENCES `douong` (`douong_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ctgh_giohang` FOREIGN KEY (`giohang_id`) REFERENCES `giohang` (`giohang_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `chitietgiohang_tuychon`
--
ALTER TABLE `chitietgiohang_tuychon`
  ADD CONSTRAINT `fk_link_ctgh_chitiet` FOREIGN KEY (`chitiet_giohang_id`) REFERENCES `chitietgiohang` (`chitiet_giohang_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_link_ctgh_tuychon` FOREIGN KEY (`tuychon_id`) REFERENCES `tuychon` (`tuychon_id`) ON UPDATE CASCADE;

--
-- Constraints for table `donhang`
--
ALTER TABLE `donhang`
  ADD CONSTRAINT `fk_donhang_khachhang` FOREIGN KEY (`khachhang_id`) REFERENCES `khachhang` (`khachhang_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `douong`
--
ALTER TABLE `douong`
  ADD CONSTRAINT `fk_douong_danhmuc` FOREIGN KEY (`danhmuc_id`) REFERENCES `danhmuc` (`danhmuc_id`) ON UPDATE CASCADE;

--
-- Constraints for table `douong_nhomtuychon`
--
ALTER TABLE `douong_nhomtuychon`
  ADD CONSTRAINT `fk_link_douong` FOREIGN KEY (`douong_id`) REFERENCES `douong` (`douong_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_link_nhom` FOREIGN KEY (`nhom_id`) REFERENCES `nhomtuychon` (`nhom_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `giohang`
--
ALTER TABLE `giohang`
  ADD CONSTRAINT `fk_giohang_khachhang` FOREIGN KEY (`khachhang_id`) REFERENCES `khachhang` (`khachhang_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `tuychon`
--
ALTER TABLE `tuychon`
  ADD CONSTRAINT `fk_tuychon_nhom` FOREIGN KEY (`nhom_id`) REFERENCES `nhomtuychon` (`nhom_id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
