-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: edua_management
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `edua_management`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `edua_management` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `edua_management`;

--
-- Table structure for table `area_presensi`
--

DROP TABLE IF EXISTS `area_presensi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `area_presensi` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nama_area` varchar(100) NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `radius_meter` int(10) unsigned NOT NULL DEFAULT 100,
  `keterangan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_area_cabang` (`cabang_id`),
  CONSTRAINT `fk_area_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `area_presensi`
--

LOCK TABLES `area_presensi` WRITE;
/*!40000 ALTER TABLE `area_presensi` DISABLE KEYS */;
INSERT INTO `area_presensi` VALUES (1,1,'Gedung Pusat EduA - Sudirman',-6.2087634,106.8455990,120,'Radius presensi staf & tutor kantor pusat'),(2,2,'EduA Cabang 1 - Margonda',-6.3728210,106.8322290,100,'Radius presensi staf & tutor Depok');
/*!40000 ALTER TABLE `area_presensi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bagan_akun`
--

DROP TABLE IF EXISTS `bagan_akun`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `bagan_akun` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `induk_id` int(10) unsigned DEFAULT NULL,
  `kode_akun` varchar(30) NOT NULL,
  `nama_akun` varchar(120) NOT NULL,
  `tipe_akun` enum('aset','kewajiban','modal','pendapatan','beban') NOT NULL,
  `saldo_normal` enum('debet','kredit') NOT NULL,
  `is_header` tinyint(1) NOT NULL DEFAULT 0,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_akun` (`cabang_id`,`kode_akun`),
  KEY `fk_akun_induk` (`induk_id`),
  CONSTRAINT `fk_akun_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_akun_induk` FOREIGN KEY (`induk_id`) REFERENCES `bagan_akun` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bagan_akun`
--

LOCK TABLES `bagan_akun` WRITE;
/*!40000 ALTER TABLE `bagan_akun` DISABLE KEYS */;
INSERT INTO `bagan_akun` VALUES (1,1,NULL,'1-00000','ASET','aset','debet',1,1),(2,1,NULL,'2-00000','KEWAJIBAN','kewajiban','kredit',1,1),(3,1,NULL,'3-00000','MODAL','modal','kredit',1,1),(4,1,NULL,'4-00000','PENDAPATAN','pendapatan','kredit',1,1),(5,1,NULL,'5-00000','BEBAN OPERASIONAL','beban','debet',1,1),(6,1,1,'1-10101','Kas Tunai','aset','debet',0,1),(7,1,1,'1-10102','Bank BCA / Utama','aset','debet',0,1),(8,1,1,'1-10103','Saldo Payment Gateway (QRIS/VA)','aset','debet',0,1),(9,1,1,'1-10201','Piutang Siswa','aset','debet',0,1),(10,1,2,'2-10101','Pendapatan Diterima Dimuka','kewajiban','kredit',0,1),(11,1,3,'3-10101','Modal Disetor','modal','kredit',0,1),(12,1,4,'4-10101','Pendapatan Jasa Bimbel','pendapatan','kredit',0,1),(13,1,4,'4-10201','Pendapatan Lain-Lain (Buku/Modul)','pendapatan','kredit',0,1),(14,1,5,'5-10101','Beban Gaji Karyawan Tetap','beban','debet',0,1),(15,1,5,'5-10102','Beban Honor Tutor Tidak Tetap','beban','debet',0,1),(16,1,5,'5-10201','Beban Operasional & Utilitas','beban','debet',0,1),(17,2,NULL,'1-00000','ASET','aset','debet',1,1),(18,2,NULL,'2-00000','KEWAJIBAN','kewajiban','kredit',1,1),(19,2,NULL,'3-00000','MODAL','modal','kredit',1,1),(20,2,NULL,'4-00000','PENDAPATAN','pendapatan','kredit',1,1),(21,2,NULL,'5-00000','BEBAN OPERASIONAL','beban','debet',1,1),(22,2,17,'1-10101','Kas Tunai','aset','debet',0,1),(23,2,17,'1-10102','Bank BCA / Utama','aset','debet',0,1),(24,2,17,'1-10103','Saldo Payment Gateway (QRIS/VA)','aset','debet',0,1),(25,2,17,'1-10201','Piutang Siswa','aset','debet',0,1),(26,2,18,'2-10101','Pendapatan Diterima Dimuka','kewajiban','kredit',0,1),(27,2,19,'3-10101','Modal Disetor','modal','kredit',0,1),(28,2,20,'4-10101','Pendapatan Jasa Bimbel','pendapatan','kredit',0,1),(29,2,20,'4-10201','Pendapatan Lain-Lain (Buku/Modul)','pendapatan','kredit',0,1),(30,2,21,'5-10101','Beban Gaji Karyawan Tetap','beban','debet',0,1),(31,2,21,'5-10102','Beban Honor Tutor Tidak Tetap','beban','debet',0,1),(32,2,21,'5-10201','Beban Operasional & Utilitas','beban','debet',0,1);
/*!40000 ALTER TABLE `bagan_akun` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `barang_inventaris`
--

DROP TABLE IF EXISTS `barang_inventaris`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `barang_inventaris` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `kode_barang` varchar(30) NOT NULL,
  `nama_barang` varchar(120) NOT NULL,
  `kategori` varchar(60) NOT NULL DEFAULT 'Modul / Buku',
  `harga_jual` decimal(15,2) NOT NULL DEFAULT 0.00,
  `stok` int(11) NOT NULL DEFAULT 0,
  `batas_minimum` int(11) NOT NULL DEFAULT 5,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_barang` (`cabang_id`,`kode_barang`),
  CONSTRAINT `fk_barang_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `barang_inventaris`
--

LOCK TABLES `barang_inventaris` WRITE;
/*!40000 ALTER TABLE `barang_inventaris` DISABLE KEYS */;
INSERT INTO `barang_inventaris` VALUES (1,1,'PST-BK-001','Buku Strategi TOEFL ITP','Modul / Buku',175000.00,24,5,1,'2026-12-13 07:07:55'),(2,1,'PST-BK-002','Modul IELTS Writing & Speaking','Modul / Buku',225000.00,15,5,1,'2026-12-13 07:07:55'),(3,2,'CB1-BK-001','Workbook Kids Level 1','Modul / Buku',120000.00,18,5,1,'2026-12-13 07:07:55');
/*!40000 ALTER TABLE `barang_inventaris` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cabang`
--

DROP TABLE IF EXISTS `cabang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cabang` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode` varchar(20) NOT NULL,
  `nama` varchar(120) NOT NULL,
  `alamat` text DEFAULT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `zona_waktu` varchar(50) NOT NULL DEFAULT 'Asia/Jakarta',
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cabang`
--

LOCK TABLES `cabang` WRITE;
/*!40000 ALTER TABLE `cabang` DISABLE KEYS */;
INSERT INTO `cabang` VALUES (1,'PUSAT','EduA Indonesia - Pusat','Jl. Jend. Sudirman No. 45, Jakarta Selatan','021-5550123','Asia/Jakarta',1,'2026-12-13 02:51:34','2026-12-13 07:07:54'),(2,'CBG01','EduA Cabang 1','Jl. Margonda Raya No. 88, Depok','021-7770456','Asia/Jakarta',1,'2026-12-13 06:12:23','2026-12-13 07:07:54');
/*!40000 ALTER TABLE `cabang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detail_jurnal`
--

DROP TABLE IF EXISTS `detail_jurnal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `detail_jurnal` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `jurnal_id` bigint(20) unsigned NOT NULL,
  `akun_id` int(10) unsigned NOT NULL,
  `debet` decimal(15,2) NOT NULL DEFAULT 0.00,
  `kredit` decimal(15,2) NOT NULL DEFAULT 0.00,
  `catatan` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_dj_jurnal` (`jurnal_id`),
  KEY `fk_dj_akun` (`akun_id`),
  CONSTRAINT `fk_dj_akun` FOREIGN KEY (`akun_id`) REFERENCES `bagan_akun` (`id`),
  CONSTRAINT `fk_dj_jurnal` FOREIGN KEY (`jurnal_id`) REFERENCES `jurnal_umum` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detail_jurnal`
--

LOCK TABLES `detail_jurnal` WRITE;
/*!40000 ALTER TABLE `detail_jurnal` DISABLE KEYS */;
INSERT INTO `detail_jurnal` VALUES (1,1,7,2400000.00,0.00,'Terima via transfer_manual'),(2,1,12,0.00,2400000.00,'Pendapatan Jasa Bimbel'),(3,2,7,3600000.00,0.00,'Terima via qris_dinamis'),(4,2,12,0.00,3600000.00,'Pendapatan Jasa Bimbel'),(5,3,7,600000.00,0.00,'Terima via virtual_account'),(6,3,12,0.00,600000.00,'Pendapatan Jasa Bimbel'),(7,4,7,2400000.00,0.00,'Terima via transfer_manual'),(8,4,12,0.00,2400000.00,'Pendapatan Jasa Bimbel'),(9,5,7,3600000.00,0.00,'Terima via virtual_account'),(10,5,12,0.00,3600000.00,'Pendapatan Jasa Bimbel'),(11,6,6,1200000.00,0.00,'Terima via tunai'),(12,6,12,0.00,1200000.00,'Pendapatan Jasa Bimbel'),(13,7,7,3600000.00,0.00,'Terima via transfer_manual'),(14,7,12,0.00,3600000.00,'Pendapatan Jasa Bimbel'),(15,8,7,50000000.00,0.00,NULL),(16,8,11,0.00,50000000.00,NULL),(17,9,14,2100000.00,0.00,NULL),(18,9,7,0.00,2100000.00,NULL),(19,10,16,850000.00,0.00,NULL),(20,10,7,0.00,850000.00,NULL),(21,11,14,2150000.00,0.00,NULL),(22,11,7,0.00,2150000.00,NULL),(23,12,15,1100000.00,0.00,NULL),(24,12,7,0.00,1100000.00,NULL),(25,13,14,2150000.00,0.00,NULL),(26,13,7,0.00,2150000.00,NULL),(27,14,15,1000000.00,0.00,NULL),(28,14,7,0.00,1000000.00,NULL),(29,15,16,1500000.00,0.00,NULL),(30,15,7,0.00,1500000.00,NULL),(31,16,7,800000.00,0.00,NULL),(32,16,13,0.00,800000.00,NULL),(33,17,22,850000.00,0.00,'Terima via tunai'),(34,17,28,0.00,850000.00,'Pendapatan Jasa Bimbel'),(35,18,23,1050000.00,0.00,'Terima via qris_dinamis'),(36,18,28,0.00,1050000.00,'Pendapatan Jasa Bimbel'),(37,19,23,1350000.00,0.00,'Terima via transfer_manual'),(38,19,28,0.00,1350000.00,'Pendapatan Jasa Bimbel'),(39,20,22,500000.00,0.00,'Terima via tunai'),(40,20,28,0.00,500000.00,'Pendapatan Jasa Bimbel'),(41,21,23,1350000.00,0.00,'Terima via transfer_manual'),(42,21,28,0.00,1350000.00,'Pendapatan Jasa Bimbel'),(43,22,23,25000000.00,0.00,NULL),(44,22,27,0.00,25000000.00,NULL),(45,23,23,3350000.00,0.00,NULL),(46,23,28,0.00,3350000.00,NULL),(47,24,30,1050000.00,0.00,NULL),(48,24,23,0.00,1050000.00,NULL),(49,25,30,1050000.00,0.00,NULL),(50,25,23,0.00,1050000.00,NULL),(51,26,32,550000.00,0.00,NULL),(52,26,23,0.00,550000.00,NULL),(53,27,30,1100000.00,0.00,NULL),(54,27,23,0.00,1100000.00,NULL),(55,28,31,900000.00,0.00,NULL),(56,28,23,0.00,900000.00,NULL),(57,29,32,600000.00,0.00,NULL),(58,29,23,0.00,600000.00,NULL),(59,30,22,480000.00,0.00,NULL),(60,30,29,0.00,480000.00,NULL);
/*!40000 ALTER TABLE `detail_jurnal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exam_results`
--

DROP TABLE IF EXISTS `exam_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `exam_results` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `external_session_id` int(11) DEFAULT NULL,
  `session_name` varchar(120) DEFAULT NULL,
  `nomor_induk` varchar(60) NOT NULL,
  `nama_lengkap` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `raw_listening` int(11) NOT NULL DEFAULT 0,
  `raw_structure` int(11) NOT NULL DEFAULT 0,
  `raw_reading` int(11) NOT NULL DEFAULT 0,
  `skala_listening` int(11) NOT NULL DEFAULT 0,
  `skala_structure` int(11) NOT NULL DEFAULT 0,
  `skala_reading` int(11) NOT NULL DEFAULT 0,
  `total_skor_toefl` int(11) NOT NULL,
  `level_cefr` varchar(16) DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_exam_results_nomor_sesi` (`nomor_induk`,`external_session_id`),
  KEY `idx_exam_results_nomor_induk` (`nomor_induk`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exam_results`
--

LOCK TABLES `exam_results` WRITE;
/*!40000 ALTER TABLE `exam_results` DISABLE KEYS */;
INSERT INTO `exam_results` VALUES (3,1,'Sesi 1','220101005','Rian Hidayatulloh','rian.hidayat@student.ac.id',0,0,0,31,31,31,310,'A2','2026-12-13 08:45:27','2026-12-13 08:56:37','2026-12-13 09:12:05'),(4,1,'Sesi 1','220101024','Nadine Aurelia','nadine.aurelia@student.ac.id',1,0,0,31,31,31,310,'A2','2026-10-17 09:36:49','2026-12-13 08:56:37','2026-12-13 09:12:05'),(5,1,'Sesi 1','220101022','Zahra Amelia Santoso','zahra.amelia@student.ac.id',0,0,0,31,31,31,310,'A2','2026-10-17 09:02:47','2026-12-13 08:56:37','2026-12-13 09:12:05'),(6,1,'Sesi 1','220101025','Rangga Arya Sena','rangga.sena@student.ac.id',0,0,0,31,31,31,310,'A2','2026-10-17 08:57:30','2026-12-13 08:56:37','2026-12-13 09:12:05');
/*!40000 ALTER TABLE `exam_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hari_libur`
--

DROP TABLE IF EXISTS `hari_libur`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `hari_libur` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `nama_libur` varchar(120) NOT NULL,
  `sumber` varchar(40) NOT NULL DEFAULT 'Lembaga',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_libur` (`cabang_id`,`tanggal`),
  CONSTRAINT `fk_libur_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hari_libur`
--

LOCK TABLES `hari_libur` WRITE;
/*!40000 ALTER TABLE `hari_libur` DISABLE KEYS */;
INSERT INTO `hari_libur` VALUES (1,1,'2026-12-25','Hari Raya Natal','Nasional','2026-12-13 07:07:55'),(2,1,'2027-01-01','Tahun Baru Masehi','Nasional','2026-12-13 07:07:55'),(3,2,'2026-12-25','Hari Raya Natal','Nasional','2026-12-13 07:07:55'),(4,2,'2027-01-01','Tahun Baru Masehi','Nasional','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `hari_libur` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hasil_ujian_eksternal`
--

DROP TABLE IF EXISTS `hasil_ujian_eksternal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `hasil_ujian_eksternal` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `prospek_id` int(10) unsigned DEFAULT NULL,
  `referensi_exam` varchar(80) DEFAULT NULL,
  `nama_peserta` varchar(120) NOT NULL,
  `email_peserta` varchar(120) DEFAULT NULL,
  `nama_ujian` varchar(120) NOT NULL DEFAULT 'TOEFL ITP',
  `skor_listening` int(11) DEFAULT NULL,
  `skor_structure` int(11) DEFAULT NULL,
  `skor_reading` int(11) DEFAULT NULL,
  `skor_total` int(11) NOT NULL,
  `level_cefr` varchar(10) DEFAULT NULL,
  `url_sertifikat` varchar(255) DEFAULT NULL,
  `selesai_pada` datetime DEFAULT NULL,
  `diterima_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `referensi_exam` (`referensi_exam`),
  KEY `fk_exam_cabang` (`cabang_id`),
  KEY `fk_exam_siswa` (`siswa_id`),
  KEY `fk_exam_prospek` (`prospek_id`),
  CONSTRAINT `fk_exam_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_exam_prospek` FOREIGN KEY (`prospek_id`) REFERENCES `prospek` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_exam_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hasil_ujian_eksternal`
--

LOCK TABLES `hasil_ujian_eksternal` WRITE;
/*!40000 ALTER TABLE `hasil_ujian_eksternal` DISABLE KEYS */;
INSERT INTO `hasil_ujian_eksternal` VALUES (1,1,1,NULL,'EXM-PST-001','Raka Pratama','raka.p@mail.com','TOEFL ITP Prediction',58,56,59,577,'B2',NULL,'2026-12-10 14:00:00','2026-12-13 07:07:55'),(2,1,2,NULL,'EXM-PST-002','Nadia Kusuma','nadia.k@mail.com','IELTS Mock Test',68,65,67,620,'C1',NULL,'2026-12-12 16:30:00','2026-12-13 07:07:55'),(3,2,11,NULL,'EXM-CB1-001','Zahra Aulia','zahra.a@mail.com','Placement Test Teens',46,44,48,460,'A2',NULL,'2026-12-11 15:30:00','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `hasil_ujian_eksternal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `izin_peran`
--

DROP TABLE IF EXISTS `izin_peran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `izin_peran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `peran_id` int(10) unsigned NOT NULL,
  `modul` varchar(60) NOT NULL,
  `bisa_lihat` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_tambah` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_ubah` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_hapus` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_setujui` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_ekspor` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_peran_modul` (`peran_id`,`modul`),
  CONSTRAINT `fk_izin_peran` FOREIGN KEY (`peran_id`) REFERENCES `peran` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `izin_peran`
--

LOCK TABLES `izin_peran` WRITE;
/*!40000 ALTER TABLE `izin_peran` DISABLE KEYS */;
/*!40000 ALTER TABLE `izin_peran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jurnal_umum`
--

DROP TABLE IF EXISTS `jurnal_umum`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jurnal_umum` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nomor_referensi` varchar(40) NOT NULL,
  `tanggal_jurnal` date NOT NULL,
  `modul_sumber` varchar(40) NOT NULL,
  `id_sumber` varchar(60) DEFAULT NULL,
  `keterangan` varchar(255) NOT NULL,
  `total_debet` decimal(15,2) NOT NULL,
  `total_kredit` decimal(15,2) NOT NULL,
  `dibuat_oleh` int(10) unsigned DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nomor_referensi` (`nomor_referensi`),
  KEY `fk_jurnal_cabang` (`cabang_id`),
  KEY `fk_jurnal_pembuat` (`dibuat_oleh`),
  CONSTRAINT `fk_jurnal_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_jurnal_pembuat` FOREIGN KEY (`dibuat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_jurnal_seimbang` CHECK (`total_debet` = `total_kredit` and `total_debet` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jurnal_umum`
--

LOCK TABLES `jurnal_umum` WRITE;
/*!40000 ALTER TABLE `jurnal_umum` DISABLE KEYS */;
INSERT INTO `jurnal_umum` VALUES (1,1,'JU-PST-INV-001','2026-12-03','pembayaran','1','Pembayaran INV-PST-2026-001 — Raka Pratama',2400000.00,2400000.00,3,'2026-12-13 07:07:55'),(2,1,'JU-PST-INV-002','2026-12-05','pembayaran','2','Pembayaran INV-PST-2026-002 — Nadia Kusuma',3600000.00,3600000.00,3,'2026-12-13 07:07:55'),(3,1,'JU-PST-INV-003','2026-12-07','pembayaran','3','Pembayaran INV-PST-2026-003 — Bima Santoso',600000.00,600000.00,3,'2026-12-13 07:07:55'),(4,1,'JU-PST-INV-005','2026-11-10','pembayaran','5','Pembayaran INV-PST-2026-005 — Kevin Wijaya',2400000.00,2400000.00,3,'2026-12-13 07:07:55'),(5,1,'JU-PST-INV-006','2026-11-18','pembayaran','6','Pembayaran INV-PST-2026-006 — Siti Rahma',3600000.00,3600000.00,3,'2026-12-13 07:07:55'),(6,1,'JU-PST-INV-007','2026-10-12','pembayaran','7','Pembayaran INV-PST-2026-007 — Dimas Arya',1200000.00,1200000.00,3,'2026-12-13 07:07:55'),(7,1,'JU-PST-INV-008','2026-10-20','pembayaran','8','Pembayaran INV-PST-2026-008 — Farah Diba',3600000.00,3600000.00,3,'2026-12-13 07:07:55'),(8,1,'JU-PST-MODAL-001','2026-10-01','modal','INIT','Setoran modal operasional EduA Pusat',50000000.00,50000000.00,1,'2026-12-13 07:07:55'),(9,1,'JU-PST-BBN-001','2026-10-25','payroll','JU-PST-BBN-001','Gaji tutor tetap Pusat (2 bulan lalu)',2100000.00,2100000.00,3,'2026-12-13 07:07:55'),(10,1,'JU-PST-BBN-002','2026-10-26','pengeluaran','JU-PST-BBN-002','Listrik, internet & kebersihan Pusat',850000.00,850000.00,3,'2026-12-13 07:07:55'),(11,1,'JU-PST-BBN-003','2026-11-25','payroll','JU-PST-BBN-003','Gaji tutor tetap Pusat (bulan lalu)',2150000.00,2150000.00,3,'2026-12-13 07:07:55'),(12,1,'JU-PST-BBN-004','2026-11-26','payroll','JU-PST-BBN-004','Honor tutor tidak tetap Pusat',1100000.00,1100000.00,3,'2026-12-13 07:07:55'),(13,1,'JU-PST-BBN-005','2026-12-06','payroll','JU-PST-BBN-005','Gaji tutor tetap Pusat (bulan ini)',2150000.00,2150000.00,3,'2026-12-13 07:07:55'),(14,1,'JU-PST-BBN-006','2026-12-08','payroll','JU-PST-BBN-006','Honor tutor tidak tetap Pusat (bulan ini)',1000000.00,1000000.00,3,'2026-12-13 07:07:55'),(15,1,'JU-PST-BBN-007','2026-12-10','pengeluaran','JU-PST-BBN-007','Sewa fasilitas & utilitas Pusat',1500000.00,1500000.00,3,'2026-12-13 07:07:55'),(16,1,'JU-PST-LAIN-001','2026-12-09','penjualan_lain','LAIN-PST','Penjualan modul & buku EduA Pusat',800000.00,800000.00,3,'2026-12-13 07:07:55'),(17,2,'JU-CB1-INV-001','2026-12-04','pembayaran','9','Pembayaran INV-CB1-2026-001 — Arkan Maulana',850000.00,850000.00,4,'2026-12-13 07:07:55'),(18,2,'JU-CB1-INV-002','2026-12-06','pembayaran','10','Pembayaran INV-CB1-2026-002 — Zahra Aulia',1050000.00,1050000.00,4,'2026-12-13 07:07:55'),(19,2,'JU-CB1-INV-003','2026-12-09','pembayaran','11','Pembayaran INV-CB1-2026-003 — Rafi Akbar',1350000.00,1350000.00,4,'2026-12-13 07:07:55'),(20,2,'JU-CB1-INV-004','2026-12-17','pembayaran','12','Pembayaran INV-CB1-2026-004 — Meysa Kartika',500000.00,500000.00,4,'2026-12-13 07:07:55'),(21,2,'JU-CB1-INV-005','2026-11-14','pembayaran','13','Pembayaran INV-CB1-2026-005 — Gilang Ramadhan',1350000.00,1350000.00,4,'2026-12-13 07:07:55'),(22,2,'JU-CB1-MODAL-001','2026-10-01','modal','INIT','Setoran modal operasional EduA Cabang 1',25000000.00,25000000.00,1,'2026-12-13 07:07:55'),(23,2,'JU-CB1-HIST-001','2026-10-15','pembayaran','HIST-CB1','Pendapatan bimbel kolektif Cabang 1 (2 bulan lalu)',3350000.00,3350000.00,4,'2026-12-13 07:07:55'),(24,2,'JU-CB1-BBN-001','2026-10-25','payroll','JU-CB1-BBN-001','Gaji tutor tetap Cabang 1 (2 bulan lalu)',1050000.00,1050000.00,4,'2026-12-13 07:07:55'),(25,2,'JU-CB1-BBN-002','2026-11-25','payroll','JU-CB1-BBN-002','Gaji tutor tetap Cabang 1 (bulan lalu)',1050000.00,1050000.00,4,'2026-12-13 07:07:55'),(26,2,'JU-CB1-BBN-003','2026-11-26','pengeluaran','JU-CB1-BBN-003','Utilitas & internet Cabang 1',550000.00,550000.00,4,'2026-12-13 07:07:55'),(27,2,'JU-CB1-BBN-004','2026-12-06','payroll','JU-CB1-BBN-004','Gaji tutor tetap Cabang 1 (bulan ini)',1100000.00,1100000.00,4,'2026-12-13 07:07:55'),(28,2,'JU-CB1-BBN-005','2026-12-08','payroll','JU-CB1-BBN-005','Honor tutor tidak tetap Cabang 1 (bulan ini)',900000.00,900000.00,4,'2026-12-13 07:07:55'),(29,2,'JU-CB1-BBN-006','2026-12-10','pengeluaran','JU-CB1-BBN-006','Operasional & alat tulis Cabang 1',600000.00,600000.00,4,'2026-12-13 07:07:55'),(30,2,'JU-CB1-LAIN-001','2026-12-07','penjualan_lain','LAIN-CB1','Penjualan workbook EduA Cabang 1',480000.00,480000.00,4,'2026-12-13 07:07:55');
/*!40000 ALTER TABLE `jurnal_umum` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `komponen_gaji`
--

DROP TABLE IF EXISTS `komponen_gaji`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `komponen_gaji` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `tipe` enum('pendapatan','potongan') NOT NULL DEFAULT 'pendapatan',
  `sumber_hitung` enum('tetap','jumlah_presensi','sesi_mengajar','komisi_program') NOT NULL DEFAULT 'tetap',
  `nominal_default` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `komponen_gaji`
--

LOCK TABLES `komponen_gaji` WRITE;
/*!40000 ALTER TABLE `komponen_gaji` DISABLE KEYS */;
INSERT INTO `komponen_gaji` VALUES (1,'Gaji Pokok Tetap','pendapatan','tetap',3200000.00,1),(2,'Tunjangan Kehadiran','pendapatan','jumlah_presensi',35000.00,1),(3,'Honor Mengajar Sesi','pendapatan','sesi_mengajar',120000.00,1),(4,'Komisi Konversi Program','pendapatan','komisi_program',100000.00,1),(5,'Potongan Keterlambatan','potongan','tetap',50000.00,1);
/*!40000 ALTER TABLE `komponen_gaji` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kunci_api`
--

DROP TABLE IF EXISTS `kunci_api`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kunci_api` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama_integrasi` varchar(100) NOT NULL,
  `layanan` enum('landing_page','edua_exam','lainnya') NOT NULL DEFAULT 'edua_exam',
  `api_key` varchar(80) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `terakhir_dipakai` timestamp NULL DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `api_key` (`api_key`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kunci_api`
--

LOCK TABLES `kunci_api` WRITE;
/*!40000 ALTER TABLE `kunci_api` DISABLE KEYS */;
INSERT INTO `kunci_api` VALUES (1,'edua exam','edua_exam','edua_exm_168593ecf90ec3a81c449d84cd801ead00b2',1,NULL,'2026-12-13 08:48:30');
/*!40000 ALTER TABLE `kunci_api` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `log_audit`
--

DROP TABLE IF EXISTS `log_audit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `log_audit` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(10) unsigned DEFAULT NULL,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `modul` varchar(60) NOT NULL,
  `aksi` varchar(40) NOT NULL,
  `tipe_entitas` varchar(60) DEFAULT NULL,
  `id_entitas` varchar(60) DEFAULT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  `data_lama_json` longtext DEFAULT NULL,
  `data_baru_json` longtext DEFAULT NULL,
  `alamat_ip` varchar(45) DEFAULT NULL,
  `browser` varchar(255) DEFAULT NULL,
  `sistem_operasi` varchar(80) DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_audit_modul_tanggal` (`modul`,`dibuat_pada`),
  KEY `fk_audit_pengguna` (`pengguna_id`),
  KEY `fk_audit_cabang` (`cabang_id`),
  CONSTRAINT `fk_audit_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `log_audit`
--

LOCK TABLES `log_audit` WRITE;
/*!40000 ALTER TABLE `log_audit` DISABLE KEYS */;
INSERT INTO `log_audit` VALUES (1,1,1,'pengaturan','UBAH','pengaturan_aplikasi',NULL,'Memperbarui 11 pengaturan branding/terminologi',NULL,'{\"format_jam\":\"24h\",\"format_tanggal\":\"dd/MM/yyyy\",\"istilah_mapel\":\"Mata Pelajaran\",\"istilah_sesi\":\"Sesi\",\"istilah_siswa\":\"Siswa\",\"istilah_tutor\":\"Tutor\",\"mata_uang\":\"IDR\",\"nama_brand\":\"EduA Management\",\"toleransi_terlambat_menit\":\"15\",\"warna_aksen\":\"#19e68d\",\"warna_utama\":\"#203989\"}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:03:30'),(2,1,1,'pengaturan','UBAH','pengaturan_aplikasi',NULL,'Memperbarui 11 pengaturan branding/terminologi',NULL,'{\"format_jam\":\"24h\",\"format_tanggal\":\"dd/MM/yyyy\",\"istilah_mapel\":\"Mata Pelajaran\",\"istilah_sesi\":\"Sesi\",\"istilah_siswa\":\"Siswa\",\"istilah_tutor\":\"Tutor\",\"mata_uang\":\"IDR\",\"nama_brand\":\"EduA Management\",\"toleransi_terlambat_menit\":\"15\",\"warna_aksen\":\"#e61919\",\"warna_utama\":\"#203989\"}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:03:37'),(3,1,1,'autentikasi','LOGIN','pengguna','1','Super Admin EduA (admin@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:04:17'),(4,1,1,'autentikasi','LOGIN','pengguna','1','Super Admin EduA (admin@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:09:34'),(5,3,1,'autentikasi','LOGIN','pengguna','3','Admin Pusat EduA (pusat@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:13:08'),(6,4,2,'autentikasi','LOGIN','pengguna','4','Admin Cabang 1 (cabang@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:13:55'),(7,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:16:49'),(8,1,1,'pengaturan','UBAH','pengaturan_aplikasi',NULL,'Memperbarui 11 pengaturan branding/terminologi',NULL,'{\"format_jam\":\"24h\",\"format_tanggal\":\"dd/MM/yyyy\",\"istilah_mapel\":\"Mata Pelajaran\",\"istilah_sesi\":\"Sesi\",\"istilah_siswa\":\"Siswa\",\"istilah_tutor\":\"Tutor\",\"mata_uang\":\"IDR\",\"nama_brand\":\"EduA Management\",\"toleransi_terlambat_menit\":\"15\",\"warna_aksen\":\"#e61919\",\"warna_utama\":\"#203989\"}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:20:02'),(9,3,1,'autentikasi','LOGIN','pengguna','3','Admin Pusat EduA (pusat@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:23:47'),(10,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:32:17'),(11,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 06:56:29'),(12,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:02:47'),(13,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:02:58'),(14,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:06:08'),(15,4,2,'autentikasi','LOGIN','pengguna','4','Admin Cabang 1 (cabang@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:24:08'),(16,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','node','Lainnya','2026-12-13 07:26:34'),(17,3,1,'autentikasi','LOGIN','pengguna','3','Admin Pusat EduA (pusat@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:28:52'),(18,3,1,'autentikasi','LOGIN','pengguna','3','Admin Pusat EduA (pusat@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:28:58'),(19,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:29:13'),(20,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:30:26'),(21,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','node','Lainnya','2026-12-13 07:30:32'),(22,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 07:35:14'),(23,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 08:36:36'),(24,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 08:45:54'),(25,1,1,'ekosistem','BUAT_API_KEY','kunci_api','1','Membuat API Key untuk edua exam (edua_exam)',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 08:48:30'),(26,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','node','Lainnya','2026-12-13 08:52:57'),(27,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','node','Lainnya','2026-12-13 09:09:15'),(28,1,1,'integrasi_exam','UBAH_KONFIG','pengaturan_aplikasi',NULL,'Memperbarui konfigurasi API EduA Exam (http://localhost:5002)',NULL,NULL,'::1','node','Lainnya','2026-12-13 09:09:16'),(29,1,1,'integrasi_exam','UBAH_KONFIG','pengaturan_aplikasi',NULL,'Memperbarui konfigurasi API EduA Exam (http://localhost:5002)',NULL,NULL,'::1','node','Lainnya','2026-12-13 09:09:16'),(30,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 09:11:10'),(31,1,1,'integrasi_exam','UBAH_KONFIG','pengaturan_aplikasi',NULL,'Memperbarui konfigurasi API EduA Exam (http://localhost:5002)',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 09:11:29'),(32,1,1,'integrasi_exam','UBAH_KONFIG','pengaturan_aplikasi',NULL,'Memperbarui konfigurasi API EduA Exam (http://localhost:5002)',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 09:12:00'),(33,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','node','Lainnya','2026-12-13 09:15:27'),(34,1,1,'autentikasi','LOGIN','pengguna','1','Owner EduA (owner@edua.id) masuk ke sistem',NULL,NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','Windows','2026-12-13 09:19:27');
/*!40000 ALTER TABLE `log_audit` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mata_pelajaran`
--

DROP TABLE IF EXISTS `mata_pelajaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mata_pelajaran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `kode` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_mapel` (`cabang_id`,`kode`),
  CONSTRAINT `fk_mapel_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mata_pelajaran`
--

LOCK TABLES `mata_pelajaran` WRITE;
/*!40000 ALTER TABLE `mata_pelajaran` DISABLE KEYS */;
INSERT INTO `mata_pelajaran` VALUES (1,1,'ENG-GEN','General English',1),(2,1,'ENG-TOEFL','TOEFL ITP Preparation',1),(3,1,'ENG-IELTS','IELTS Intensive',1),(4,1,'ENG-CONV','Conversation Club',1),(5,2,'ENG-KIDS','English for Kids',1),(6,2,'ENG-SMP','English Junior High',1),(7,2,'MATH-EN','Bilingual Mathematics',1);
/*!40000 ALTER TABLE `mata_pelajaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paket_belajar`
--

DROP TABLE IF EXISTS `paket_belajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `paket_belajar` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `program_id` int(10) unsigned NOT NULL,
  `mapel_id` int(10) unsigned DEFAULT NULL,
  `nama` varchar(120) NOT NULL,
  `tipe_tagihan` enum('kuota','bulanan','intensif') NOT NULL DEFAULT 'kuota',
  `jumlah_sesi` int(10) unsigned NOT NULL DEFAULT 8,
  `masa_berlaku_hari` int(10) unsigned NOT NULL DEFAULT 30,
  `harga` decimal(15,2) NOT NULL DEFAULT 0.00,
  `tipe_bagi_hasil_tutor` enum('nominal','persen') NOT NULL DEFAULT 'nominal',
  `nilai_bagi_hasil_tutor` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `fk_paket_program` (`program_id`),
  KEY `fk_paket_mapel` (`mapel_id`),
  CONSTRAINT `fk_paket_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mata_pelajaran` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_paket_program` FOREIGN KEY (`program_id`) REFERENCES `program_belajar` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paket_belajar`
--

LOCK TABLES `paket_belajar` WRITE;
/*!40000 ALTER TABLE `paket_belajar` DISABLE KEYS */;
INSERT INTO `paket_belajar` VALUES (1,1,1,'General English 8 Sesi','kuota',8,45,1200000.00,'nominal',125000.00,1),(2,2,2,'TOEFL ITP 12 Sesi','intensif',12,60,2400000.00,'nominal',175000.00,1),(3,2,3,'IELTS Intensive 16 Sesi','intensif',16,60,3600000.00,'nominal',200000.00,1),(4,3,4,'Conversation Bulanan','bulanan',8,30,950000.00,'nominal',140000.00,1),(5,4,5,'Kids Fun English 8 Sesi','kuota',8,30,850000.00,'nominal',100000.00,1),(6,4,6,'Teens Grammar 8 Sesi','bulanan',8,30,1050000.00,'nominal',110000.00,1),(7,5,7,'Bilingual Math 10 Sesi','kuota',10,45,1350000.00,'nominal',115000.00,1);
/*!40000 ALTER TABLE `paket_belajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pembayaran`
--

DROP TABLE IF EXISTS `pembayaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pembayaran` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tagihan_id` bigint(20) unsigned NOT NULL,
  `metode` enum('qris_dinamis','virtual_account','transfer_manual','tunai') NOT NULL DEFAULT 'tunai',
  `referensi_gateway` varchar(100) DEFAULT NULL,
  `url_bukti` varchar(255) DEFAULT NULL,
  `nominal` decimal(15,2) NOT NULL,
  `status` enum('menunggu','terverifikasi','ditolak') NOT NULL DEFAULT 'menunggu',
  `diverifikasi_oleh` int(10) unsigned DEFAULT NULL,
  `dibayar_pada` datetime DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `referensi_gateway` (`referensi_gateway`),
  KEY `fk_bayar_tagihan` (`tagihan_id`),
  KEY `fk_bayar_verifikator` (`diverifikasi_oleh`),
  CONSTRAINT `fk_bayar_tagihan` FOREIGN KEY (`tagihan_id`) REFERENCES `tagihan` (`id`),
  CONSTRAINT `fk_bayar_verifikator` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pembayaran`
--

LOCK TABLES `pembayaran` WRITE;
/*!40000 ALTER TABLE `pembayaran` DISABLE KEYS */;
INSERT INTO `pembayaran` VALUES (1,1,'transfer_manual','REF-PST-1-1797145675019',NULL,2400000.00,'terverifikasi',3,'2026-12-03 10:15:00','2026-12-13 07:07:55'),(2,2,'qris_dinamis','REF-PST-2-1797145675028',NULL,3600000.00,'terverifikasi',3,'2026-12-05 10:15:00','2026-12-13 07:07:55'),(3,3,'virtual_account','REF-PST-3-1797145675038',NULL,600000.00,'terverifikasi',3,'2026-12-07 10:15:00','2026-12-13 07:07:55'),(4,5,'transfer_manual','REF-PST-5-1797145675047',NULL,2400000.00,'terverifikasi',3,'2026-11-10 10:15:00','2026-12-13 07:07:55'),(5,6,'virtual_account','REF-PST-6-1797145675052',NULL,3600000.00,'terverifikasi',3,'2026-11-18 10:15:00','2026-12-13 07:07:55'),(6,7,'tunai','REF-PST-7-1797145675058',NULL,1200000.00,'terverifikasi',3,'2026-10-12 10:15:00','2026-12-13 07:07:55'),(7,8,'transfer_manual','REF-PST-8-1797145675064',NULL,3600000.00,'terverifikasi',3,'2026-10-20 10:15:00','2026-12-13 07:07:55'),(8,9,'tunai','REF-CB1-1-1797145675228',NULL,850000.00,'terverifikasi',4,'2026-12-04 14:20:00','2026-12-13 07:07:55'),(9,10,'qris_dinamis','REF-CB1-2-1797145675239',NULL,1050000.00,'terverifikasi',4,'2026-12-06 14:20:00','2026-12-13 07:07:55'),(10,11,'transfer_manual','REF-CB1-3-1797145675247',NULL,1350000.00,'terverifikasi',4,'2026-12-09 14:20:00','2026-12-13 07:07:55'),(11,12,'tunai','REF-CB1-4-1797145675253',NULL,500000.00,'terverifikasi',4,'2026-12-17 14:20:00','2026-12-13 07:07:55'),(12,13,'transfer_manual','REF-CB1-5-1797145675259',NULL,1350000.00,'terverifikasi',4,'2026-11-14 14:20:00','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `pembayaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pembayaran_online`
--

DROP TABLE IF EXISTS `pembayaran_online`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pembayaran_online` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `order_id` varchar(100) NOT NULL,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `nama_pembayar` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telepon` varchar(40) DEFAULT NULL,
  `nama_paket` varchar(150) DEFAULT NULL,
  `nominal` decimal(15,2) NOT NULL DEFAULT 0.00,
  `metode_pembayaran` varchar(60) DEFAULT NULL,
  `status` enum('pending','paid','expired','failed','refunded') NOT NULL DEFAULT 'pending',
  `provider` varchar(40) NOT NULL DEFAULT 'midtrans',
  `paid_at` datetime DEFAULT NULL,
  `raw_payload` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`),
  KEY `idx_pay_online_status` (`status`),
  KEY `fk_pay_online_cabang` (`cabang_id`),
  CONSTRAINT `fk_pay_online_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pembayaran_online`
--

LOCK TABLES `pembayaran_online` WRITE;
/*!40000 ALTER TABLE `pembayaran_online` DISABLE KEYS */;
/*!40000 ALTER TABLE `pembayaran_online` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pendaftaran_paket`
--

DROP TABLE IF EXISTS `pendaftaran_paket`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pendaftaran_paket` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned NOT NULL,
  `paket_id` int(10) unsigned NOT NULL,
  `total_sesi` int(10) unsigned NOT NULL,
  `sisa_sesi` int(10) unsigned NOT NULL,
  `tanggal_kadaluarsa` date DEFAULT NULL,
  `status` enum('aktif','kadaluarsa','selesai','dibatalkan') NOT NULL DEFAULT 'aktif',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_daftar_cabang` (`cabang_id`),
  KEY `fk_daftar_siswa` (`siswa_id`),
  KEY `fk_daftar_paket` (`paket_id`),
  CONSTRAINT `fk_daftar_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_daftar_paket` FOREIGN KEY (`paket_id`) REFERENCES `paket_belajar` (`id`),
  CONSTRAINT `fk_daftar_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pendaftaran_paket`
--

LOCK TABLES `pendaftaran_paket` WRITE;
/*!40000 ALTER TABLE `pendaftaran_paket` DISABLE KEYS */;
INSERT INTO `pendaftaran_paket` VALUES (1,1,1,2,12,7,'2027-01-27','aktif','2026-12-13 07:07:55'),(2,1,2,3,16,12,'2027-01-27','aktif','2026-12-13 07:07:55'),(3,1,3,1,8,6,'2027-01-27','aktif','2026-12-13 07:07:55'),(4,1,4,4,8,5,'2027-01-27','aktif','2026-12-13 07:07:55'),(5,1,5,2,12,4,'2027-01-27','aktif','2026-12-13 07:07:55'),(6,1,6,3,16,6,'2027-01-27','aktif','2026-12-13 07:07:55'),(7,1,7,1,8,2,'2027-01-27','aktif','2026-12-13 07:07:55'),(8,1,8,3,16,3,'2027-01-27','aktif','2026-12-13 07:07:55'),(9,2,10,5,8,5,'2027-01-12','aktif','2026-12-13 07:07:55'),(10,2,11,6,8,6,'2027-01-12','aktif','2026-12-13 07:07:55'),(11,2,12,7,10,7,'2027-01-12','aktif','2026-12-13 07:07:55'),(12,2,13,6,8,4,'2027-01-12','aktif','2026-12-13 07:07:55'),(13,2,14,7,10,3,'2027-01-12','aktif','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `pendaftaran_paket` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengajuan_pengganti`
--

DROP TABLE IF EXISTS `pengajuan_pengganti`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengajuan_pengganti` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sesi_id` bigint(20) unsigned NOT NULL,
  `tutor_asal_id` int(10) unsigned NOT NULL,
  `tutor_pengganti_id` int(10) unsigned DEFAULT NULL,
  `mode_bagi_honor` enum('alih_penuh','persentase_kustom') NOT NULL DEFAULT 'alih_penuh',
  `persen_pengganti` decimal(5,2) NOT NULL DEFAULT 100.00,
  `alasan` varchar(255) NOT NULL,
  `status` enum('menunggu','diterima','ditolak','selesai') NOT NULL DEFAULT 'menunggu',
  `disetujui_oleh` int(10) unsigned DEFAULT NULL,
  `selesai_pada` datetime DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_ganti_sesi` (`sesi_id`),
  KEY `fk_ganti_asal` (`tutor_asal_id`),
  KEY `fk_ganti_pengganti` (`tutor_pengganti_id`),
  KEY `fk_ganti_approver` (`disetujui_oleh`),
  CONSTRAINT `fk_ganti_approver` FOREIGN KEY (`disetujui_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ganti_asal` FOREIGN KEY (`tutor_asal_id`) REFERENCES `tutor` (`id`),
  CONSTRAINT `fk_ganti_pengganti` FOREIGN KEY (`tutor_pengganti_id`) REFERENCES `tutor` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ganti_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengajuan_pengganti`
--

LOCK TABLES `pengajuan_pengganti` WRITE;
/*!40000 ALTER TABLE `pengajuan_pengganti` DISABLE KEYS */;
INSERT INTO `pengajuan_pengganti` VALUES (1,3,3,4,'alih_penuh',100.00,'Tutor utama ada rapat kurikulum pusat.','menunggu',NULL,NULL,'2026-12-13 07:07:55');
/*!40000 ALTER TABLE `pengajuan_pengganti` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengaturan_aplikasi`
--

DROP TABLE IF EXISTS `pengaturan_aplikasi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengaturan_aplikasi` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `kunci` varchar(80) NOT NULL,
  `nilai` longtext DEFAULT NULL,
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_kunci` (`cabang_id`,`kunci`),
  CONSTRAINT `fk_pengaturan_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengaturan_aplikasi`
--

LOCK TABLES `pengaturan_aplikasi` WRITE;
/*!40000 ALTER TABLE `pengaturan_aplikasi` DISABLE KEYS */;
INSERT INTO `pengaturan_aplikasi` VALUES (1,1,'nama_brand','EduA Management','2026-12-13 02:51:34'),(2,1,'warna_utama','#203989','2026-12-13 02:51:34'),(3,1,'warna_aksen','#e61919','2026-12-13 06:03:37'),(4,1,'mata_uang','IDR','2026-12-13 02:51:34'),(5,1,'format_tanggal','dd/MM/yyyy','2026-12-13 02:51:34'),(6,1,'format_jam','24h','2026-12-13 02:51:34'),(7,1,'istilah_siswa','Siswa','2026-12-13 02:51:34'),(8,1,'istilah_tutor','Tutor','2026-12-13 02:51:34'),(9,1,'istilah_sesi','Sesi','2026-12-13 02:51:34'),(10,1,'istilah_mapel','Mata Pelajaran','2026-12-13 02:51:34'),(11,1,'toleransi_terlambat_menit','15','2026-12-13 02:51:34'),(49,1,'exam_integration_api_key','edua_0f617dc2cdc80d1c343ba99d79ce4a33e167caf2','2026-12-13 09:12:00'),(50,1,'exam_api_base_url','http://localhost:5002','2026-12-13 09:11:29');
/*!40000 ALTER TABLE `pengaturan_aplikasi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengguna` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned DEFAULT NULL,
  `peran_id` int(10) unsigned NOT NULL,
  `kode_pegawai` varchar(30) DEFAULT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `email` varchar(120) NOT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `kata_sandi` varchar(255) NOT NULL,
  `url_avatar` varchar(255) DEFAULT NULL,
  `status_kepegawaian` enum('tetap','kontrak','tidak_tetap','non_pegawai') NOT NULL DEFAULT 'non_pegawai',
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `login_terakhir` timestamp NULL DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  `diperbarui_pada` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `kode_pegawai` (`kode_pegawai`),
  KEY `fk_pengguna_cabang` (`cabang_id`),
  KEY `fk_pengguna_peran` (`peran_id`),
  CONSTRAINT `fk_pengguna_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pengguna_peran` FOREIGN KEY (`peran_id`) REFERENCES `peran` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengguna`
--

LOCK TABLES `pengguna` WRITE;
/*!40000 ALTER TABLE `pengguna` DISABLE KEYS */;
INSERT INTO `pengguna` VALUES (1,1,6,'EDU-0001','Owner EduA','owner@edua.id','+62 812-0000-0000','$2b$10$AWnoqQtIKm0FMczQOPQduO.cugTozxMbJ6mEUMzNjM2U/c6dTVRv6',NULL,'tetap',1,'2026-12-13 09:19:27','2026-12-13 02:51:41','2026-12-13 09:19:27'),(3,1,7,NULL,'Admin Pusat EduA','pusat@edua.id',NULL,'$2b$10$KOTj0WwgrfOwsXtrJ67G5u1xQYOo/Hajx4x8w9Ss36.PsScppnZRy',NULL,'tetap',1,'2026-12-13 07:28:58','2026-12-13 06:12:23','2026-12-13 07:28:58'),(4,2,8,NULL,'Admin Cabang 1','cabang@edua.id',NULL,'$2b$10$vLo6ha/AvXns3Sd8K3H3n.APQysD78dMrqhu37SYZKkGX9JQvUHNe',NULL,'tetap',1,'2026-12-13 07:24:07','2026-12-13 06:12:23','2026-12-13 07:24:07');
/*!40000 ALTER TABLE `pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengumuman`
--

DROP TABLE IF EXISTS `pengumuman`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengumuman` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `judul` varchar(140) NOT NULL,
  `isi` text NOT NULL,
  `audiens` enum('semua','staf','tutor','siswa') NOT NULL DEFAULT 'semua',
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pengumuman_cabang` (`cabang_id`),
  CONSTRAINT `fk_pengumuman_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengumuman`
--

LOCK TABLES `pengumuman` WRITE;
/*!40000 ALTER TABLE `pengumuman` DISABLE KEYS */;
INSERT INTO `pengumuman` VALUES (1,1,'Tryout TOEFL ITP Akhir Tahun','Simulasi TOEFL resmi diselenggarakan Sabtu depan di Gedung Pusat.','semua',1,'2026-12-13 07:07:55'),(2,1,'Deadline Rekap Honor Tutor','Mohon seluruh tutor memastikan status sesi selesai sebelum tanggal 25.','tutor',1,'2026-12-13 07:07:55'),(3,2,'Kelas Kreatif Kids Akhir Semester','Orang tua diundang hadir pada sesi showcase hari Sabtu di Cabang 1.','semua',1,'2026-12-13 07:07:55');
/*!40000 ALTER TABLE `pengumuman` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `penjualan_lain`
--

DROP TABLE IF EXISTS `penjualan_lain`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `penjualan_lain` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `barang_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `jumlah` int(10) unsigned NOT NULL DEFAULT 1,
  `harga_satuan` decimal(15,2) NOT NULL,
  `total_nominal` decimal(15,2) NOT NULL,
  `metode` enum('tunai','transfer_manual','qris_dinamis') NOT NULL DEFAULT 'tunai',
  `keterangan` varchar(255) DEFAULT NULL,
  `dijual_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_jual_cabang` (`cabang_id`),
  KEY `fk_jual_barang` (`barang_id`),
  KEY `fk_jual_siswa` (`siswa_id`),
  CONSTRAINT `fk_jual_barang` FOREIGN KEY (`barang_id`) REFERENCES `barang_inventaris` (`id`),
  CONSTRAINT `fk_jual_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_jual_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `penjualan_lain`
--

LOCK TABLES `penjualan_lain` WRITE;
/*!40000 ALTER TABLE `penjualan_lain` DISABLE KEYS */;
INSERT INTO `penjualan_lain` VALUES (1,1,1,1,2,175000.00,350000.00,'qris_dinamis','Pembelian modul TOEFL','2026-12-13 07:07:55'),(2,1,2,2,2,225000.00,450000.00,'transfer_manual','Pembelian modul IELTS','2026-12-13 07:07:55'),(3,2,3,10,4,120000.00,480000.00,'tunai','Pembelian workbook kelas Kids','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `penjualan_lain` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `peran`
--

DROP TABLE IF EXISTS `peran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `peran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `kode` varchar(40) NOT NULL,
  `nama` varchar(80) NOT NULL,
  `deskripsi` varchar(255) DEFAULT NULL,
  `peran_sistem` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `peran`
--

LOCK TABLES `peran` WRITE;
/*!40000 ALTER TABLE `peran` DISABLE KEYS */;
INSERT INTO `peran` VALUES (6,'owner','Owner','Pemilik - akses penuh, memantau & berpindah antar pusat dan semua cabang',1,'2026-12-13 06:07:45'),(7,'admin_pusat','Admin Pusat','Mengelola operasional kantor pusat',1,'2026-12-13 06:07:45'),(8,'admin_cabang','Admin Cabang','Mengelola operasional satu cabang tertentu',1,'2026-12-13 06:07:45');
/*!40000 ALTER TABLE `peran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `presensi_pegawai`
--

DROP TABLE IF EXISTS `presensi_pegawai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `presensi_pegawai` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(10) unsigned NOT NULL,
  `area_id` int(10) unsigned DEFAULT NULL,
  `jenis` enum('masuk','pulang','khusus') NOT NULL DEFAULT 'masuk',
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `jarak_meter` int(11) DEFAULT NULL,
  `dalam_radius` tinyint(1) NOT NULL DEFAULT 1,
  `catatan` varchar(255) DEFAULT NULL,
  `dicatat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pp_pengguna` (`pengguna_id`),
  KEY `fk_pp_area` (`area_id`),
  CONSTRAINT `fk_pp_area` FOREIGN KEY (`area_id`) REFERENCES `area_presensi` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pp_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `presensi_pegawai`
--

LOCK TABLES `presensi_pegawai` WRITE;
/*!40000 ALTER TABLE `presensi_pegawai` DISABLE KEYS */;
INSERT INTO `presensi_pegawai` VALUES (1,3,1,'masuk',-6.2087500,106.8456100,14,1,'Check-in pagi kantor pusat','2026-12-13 07:07:55'),(2,4,2,'masuk',-6.3728100,106.8322400,12,1,'Check-in pagi Cabang 1','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `presensi_pegawai` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `program_belajar`
--

DROP TABLE IF EXISTS `program_belajar`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `program_belajar` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nama` varchar(120) NOT NULL,
  `honor_default_tutor` decimal(15,2) NOT NULL DEFAULT 0.00,
  `deskripsi` text DEFAULT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `fk_program_cabang` (`cabang_id`),
  CONSTRAINT `fk_program_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `program_belajar`
--

LOCK TABLES `program_belajar` WRITE;
/*!40000 ALTER TABLE `program_belajar` DISABLE KEYS */;
INSERT INTO `program_belajar` VALUES (1,1,'Regular English Adult',125000.00,'Kelas bahasa Inggris umum dewasa & mahasiswa.',1),(2,1,'TOEFL & IELTS Mastery',175000.00,'Persiapan skor tinggi tes standar internasional.',1),(3,1,'Executive Conversation',150000.00,'Fokus kefasihan speaking untuk kebutuhan kerja.',1),(4,2,'Kids & Teens English',100000.00,'Belajar bahasa Inggris seru untuk SD & SMP.',1),(5,2,'Bilingual Academic',115000.00,'Pendampingan matematika bilingual kurikulum nasional & Cambridge.',1);
/*!40000 ALTER TABLE `program_belajar` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prospek`
--

DROP TABLE IF EXISTS `prospek`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `prospek` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `sumber_id` int(10) unsigned DEFAULT NULL,
  `penanggung_jawab_id` int(10) unsigned DEFAULT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `telepon` varchar(30) NOT NULL,
  `email` varchar(120) DEFAULT NULL,
  `minat_mapel` varchar(100) DEFAULT NULL,
  `tahap` enum('baru','dihubungi','jadwal_trial','selesai_trial','bergabung','batal') NOT NULL DEFAULT 'baru',
  `jadwal_followup` datetime DEFAULT NULL,
  `jadwal_trial` datetime DEFAULT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `catatan` text DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_prospek_cabang` (`cabang_id`),
  KEY `fk_prospek_sumber` (`sumber_id`),
  KEY `fk_prospek_pj` (`penanggung_jawab_id`),
  KEY `fk_prospek_siswa` (`siswa_id`),
  CONSTRAINT `fk_prospek_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_prospek_pj` FOREIGN KEY (`penanggung_jawab_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_prospek_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_prospek_sumber` FOREIGN KEY (`sumber_id`) REFERENCES `sumber_prospek` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prospek`
--

LOCK TABLES `prospek` WRITE;
/*!40000 ALTER TABLE `prospek` DISABLE KEYS */;
INSERT INTO `prospek` VALUES (1,1,1,3,'Bagas Saputra','08561110001','bagas@mail.com','IELTS Intensive','baru','2026-12-14 10:00:00',NULL,NULL,'Tanya jadwal kelas malam untuk persiapan beasiswa LPDP.','2026-12-13 07:07:55'),(2,1,3,3,'Intan Permatasari','08561110002','intan@mail.com','TOEFL ITP Preparation','dihubungi','2026-12-15 14:00:00',NULL,NULL,'Tertarik paket intensif 12 sesi.','2026-12-13 07:07:55'),(3,1,2,3,'Rendra Wijanarko','08561110003','rendra@mail.com','Conversation Club','jadwal_trial','2026-12-13 15:00:00','2026-12-13 16:00:00',NULL,'Trial class sudah dijadwalkan hari ini.','2026-12-13 07:07:55'),(4,1,4,3,'Salsa Nabila','08561110004','salsa@mail.com','General English','selesai_trial','2026-12-14 11:00:00',NULL,NULL,'Menunggu konfirmasi orang tua.','2026-12-13 07:07:55'),(5,1,3,3,'Raka Pratama','081210001001','raka.p@mail.com','General English','bergabung',NULL,NULL,1,'Sudah resmi daftar dan aktif.','2026-12-13 07:07:55'),(6,2,4,4,'Naufal Hakim','08572220001','naufal@mail.com','English for Kids','baru','2026-12-14 09:30:00',NULL,NULL,'Rekomendasi dari wali murid Arkan.','2026-12-13 07:07:55'),(7,2,5,4,'Kirana Putri','08572220002','kirana@mail.com','Bilingual Mathematics','dihubungi','2026-12-15 13:30:00',NULL,NULL,'Menanyakan jadwal sore hari Selasa & Kamis.','2026-12-13 07:07:55'),(8,2,1,4,'Daffa Pratama','08572220003','daffa@mail.com','English Junior High','jadwal_trial','2026-12-13 14:00:00','2026-12-14 15:30:00',NULL,'Orang tua akan mengantar langsung ke Cabang 1.','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `prospek` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rekap_presensi_staf`
--

DROP TABLE IF EXISTS `rekap_presensi_staf`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rekap_presensi_staf` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nama_pegawai` varchar(120) NOT NULL,
  `jabatan` enum('tutor','staf','admin') NOT NULL DEFAULT 'tutor',
  `tanggal` date NOT NULL,
  `status` enum('hadir','izin','sakit','alpha') NOT NULL DEFAULT 'hadir',
  `jam_masuk` varchar(10) DEFAULT NULL,
  `jam_pulang` varchar(10) DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `dicatat_oleh` int(10) unsigned DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_presensi_cabang_tgl` (`cabang_id`,`tanggal`),
  KEY `fk_rekap_presensi_pencatat` (`dicatat_oleh`),
  CONSTRAINT `fk_rekap_presensi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rekap_presensi_pencatat` FOREIGN KEY (`dicatat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rekap_presensi_staf`
--

LOCK TABLES `rekap_presensi_staf` WRITE;
/*!40000 ALTER TABLE `rekap_presensi_staf` DISABLE KEYS */;
INSERT INTO `rekap_presensi_staf` VALUES (1,1,'Mr. Jonathan Lee','tutor','2026-12-13','hadir','08:00','17:00','Sesi TOEFL & konsultasi',3,'2026-12-13 07:29:17'),(2,1,'Ms. Clara Wijaya','tutor','2026-12-13','hadir','08:15','16:30','Kelas IELTS',3,'2026-12-13 07:29:17'),(3,1,'Mr. Reza Mahendra','tutor','2026-12-12','izin',NULL,NULL,'Izin acara keluarga',3,'2026-12-13 07:29:17'),(4,1,'Admin Pusat','admin','2026-12-13','hadir','08:00','17:00','Shift pagi kantor pusat',3,'2026-12-13 07:29:17'),(5,2,'Ms. Dinda Permata','tutor','2026-12-13','hadir','13:00','19:00','Kelas Kids & Bilingual Math',4,'2026-12-13 07:29:17'),(6,2,'Mr. Fajar Nugroho','tutor','2026-12-12','sakit',NULL,NULL,'Demam ringan',4,'2026-12-13 07:29:17'),(7,2,'Admin Cabang 1','admin','2026-12-13','hadir','09:00','17:00','Front desk cabang 1',4,'2026-12-13 07:29:17');
/*!40000 ALTER TABLE `rekap_presensi_staf` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesi_kelas`
--

DROP TABLE IF EXISTS `sesi_kelas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sesi_kelas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `mapel_id` int(10) unsigned NOT NULL,
  `tutor_utama_id` int(10) unsigned NOT NULL,
  `tutor_aktual_id` int(10) unsigned NOT NULL,
  `nama_lokasi` varchar(120) DEFAULT NULL,
  `waktu_mulai` datetime NOT NULL,
  `waktu_selesai` datetime NOT NULL,
  `nominal_honor` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status` enum('terjadwal','berlangsung','selesai','tidak_hadir','izin','dibatalkan') NOT NULL DEFAULT 'terjadwal',
  `catatan` text DEFAULT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_sesi_waktu_mulai` (`waktu_mulai`),
  KEY `fk_sesi_cabang` (`cabang_id`),
  KEY `fk_sesi_siswa` (`siswa_id`),
  KEY `fk_sesi_mapel` (`mapel_id`),
  KEY `fk_sesi_tutor_utama` (`tutor_utama_id`),
  KEY `fk_sesi_tutor_aktual` (`tutor_aktual_id`),
  CONSTRAINT `fk_sesi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_sesi_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mata_pelajaran` (`id`),
  CONSTRAINT `fk_sesi_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_sesi_tutor_aktual` FOREIGN KEY (`tutor_aktual_id`) REFERENCES `tutor` (`id`),
  CONSTRAINT `fk_sesi_tutor_utama` FOREIGN KEY (`tutor_utama_id`) REFERENCES `tutor` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesi_kelas`
--

LOCK TABLES `sesi_kelas` WRITE;
/*!40000 ALTER TABLE `sesi_kelas` DISABLE KEYS */;
INSERT INTO `sesi_kelas` VALUES (1,1,1,2,1,1,'Ruang A - Sudirman','2026-12-13 09:00:00','2026-12-13 10:30:00',175000.00,'selesai','Latihan Listening Part A & B.','2026-12-13 07:07:55'),(2,1,2,3,2,2,'Ruang B - Sudirman','2026-12-13 13:00:00','2026-12-13 14:30:00',200000.00,'berlangsung','Writing Task 2 essay structure.','2026-12-13 07:07:55'),(3,1,3,1,3,3,'Ruang C - Sudirman','2026-12-13 16:00:00','2026-12-13 17:30:00',140000.00,'terjadwal','Grammar review tenses.','2026-12-13 07:07:55'),(4,1,4,4,4,4,'Online Zoom','2026-12-11 19:00:00','2026-12-11 20:30:00',135000.00,'selesai','Business presentation roleplay.','2026-12-13 07:07:55'),(5,1,5,2,1,3,'Ruang A - Sudirman','2026-12-08 10:00:00','2026-12-08 11:30:00',175000.00,'selesai','Reading comprehension drills (tutor pengganti).','2026-12-13 07:07:55'),(6,2,10,5,5,5,'Ruang 1 - Margonda','2026-12-13 14:00:00','2026-12-13 15:00:00',100000.00,'terjadwal','Vocabulary animals & phonics.','2026-12-13 07:07:55'),(7,2,11,6,6,6,'Ruang 2 - Margonda','2026-12-13 16:00:00','2026-12-13 17:30:00',110000.00,'terjadwal','Simple past vs present perfect.','2026-12-13 07:07:55'),(8,2,12,7,5,5,'Ruang 1 - Margonda','2026-12-12 15:00:00','2026-12-12 16:30:00',115000.00,'selesai','Fractions & word problems in English.','2026-12-13 07:07:55'),(9,2,13,6,6,6,'Ruang 2 - Margonda','2026-12-10 16:00:00','2026-12-10 17:30:00',110000.00,'selesai','Reading narrative text.','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `sesi_kelas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `siswa`
--

DROP TABLE IF EXISTS `siswa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `siswa` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `pengguna_id` int(10) unsigned DEFAULT NULL,
  `nis` varchar(30) NOT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `telepon_wali` varchar(30) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `asal_sekolah` varchar(120) DEFAULT NULL,
  `jenjang_kelas` varchar(30) DEFAULT NULL,
  `kode_akses_wali` varchar(6) DEFAULT NULL,
  `status` enum('aktif','cuti','alumni','nonaktif') NOT NULL DEFAULT 'aktif',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nis` (`nis`),
  KEY `fk_siswa_cabang` (`cabang_id`),
  KEY `fk_siswa_pengguna` (`pengguna_id`),
  CONSTRAINT `fk_siswa_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_siswa_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `siswa`
--

LOCK TABLES `siswa` WRITE;
/*!40000 ALTER TABLE `siswa` DISABLE KEYS */;
INSERT INTO `siswa` VALUES (1,1,NULL,'PST-2026-001','Raka Pratama','081210001001','081210002001','raka.p@mail.com','SMA Negeri 8 Jakarta','12 SMA','398725','aktif','2026-12-13 07:07:54'),(2,1,NULL,'PST-2026-002','Nadia Kusuma','081210001002','081210002002','nadia.k@mail.com','Universitas Indonesia','Mahasiswa','415869','aktif','2026-12-13 07:07:54'),(3,1,NULL,'PST-2026-003','Bima Santoso','081210001003','081210002003','bima.s@mail.com','SMA LabSchool','11 SMA','327161','aktif','2026-12-13 07:07:54'),(4,1,NULL,'PST-2026-004','Alya Putri','081210001004','081210002004','alya.p@mail.com','BINUS University','Mahasiswa','796964','aktif','2026-12-13 07:07:54'),(5,1,NULL,'PST-2026-005','Kevin Wijaya','081210001005','081210002005','kevin.w@mail.com','PT Mandiri Digital','Umum','837392','aktif','2026-12-13 07:07:54'),(6,1,NULL,'PST-2026-006','Siti Rahma','081210001006','081210002006','siti.r@mail.com','UIN Syarif Hidayatullah','Mahasiswa','280982','aktif','2026-12-13 07:07:54'),(7,1,NULL,'PST-2026-007','Dimas Arya','081210001007','081210002007','dimas.a@mail.com','SMA Negeri 3 Jakarta','12 SMA','651834','aktif','2026-12-13 07:07:54'),(8,1,NULL,'PST-2026-008','Farah Diba','081210001008','081210002008','farah.d@mail.com','Telkom Corp Jakarta','Umum','255434','aktif','2026-12-13 07:07:54'),(9,1,NULL,'PST-2026-009','Hana Pertiwi','081210001009','081210002009','hana.p@mail.com','Universitas Trisakti','Mahasiswa','931698','cuti','2026-12-13 07:07:55'),(10,2,NULL,'CB1-2026-001','Arkan Maulana','081310001001','081310002001','arkan.m@mail.com','SDIT Nurul Fikri','5 SD','682105','aktif','2026-12-13 07:07:55'),(11,2,NULL,'CB1-2026-002','Zahra Aulia','081310001002','081310002002','zahra.a@mail.com','SMP Negeri 1 Depok','8 SMP','749422','aktif','2026-12-13 07:07:55'),(12,2,NULL,'CB1-2026-003','Rafi Akbar','081310001003','081310002003','rafi.a@mail.com','SD Al-Azhar 46','6 SD','874106','aktif','2026-12-13 07:07:55'),(13,2,NULL,'CB1-2026-004','Meysa Kartika','081310001004','081310002004','meysa.k@mail.com','SMP Mardiyuana','9 SMP','773375','aktif','2026-12-13 07:07:55'),(14,2,NULL,'CB1-2026-005','Gilang Ramadhan','081310001005','081310002005','gilang.r@mail.com','SMP Negeri 2 Depok','7 SMP','378305','aktif','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `siswa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sumber_prospek`
--

DROP TABLE IF EXISTS `sumber_prospek`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sumber_prospek` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(80) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sumber_prospek`
--

LOCK TABLES `sumber_prospek` WRITE;
/*!40000 ALTER TABLE `sumber_prospek` DISABLE KEYS */;
INSERT INTO `sumber_prospek` VALUES (1,'Instagram Ads',1),(2,'Google Search',1),(3,'Website Landing Page',1),(4,'Rekomendasi Teman',1),(5,'Kunjungan Langsung',1);
/*!40000 ALTER TABLE `sumber_prospek` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tagihan`
--

DROP TABLE IF EXISTS `tagihan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tagihan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `nomor_tagihan` varchar(40) NOT NULL,
  `siswa_id` int(10) unsigned NOT NULL,
  `pendaftaran_id` bigint(20) unsigned DEFAULT NULL,
  `total_tagihan` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_dibayar` decimal(15,2) NOT NULL DEFAULT 0.00,
  `jatuh_tempo` date NOT NULL,
  `status` enum('belum_lunas','sebagian','lunas','kadaluarsa','batal') NOT NULL DEFAULT 'belum_lunas',
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nomor_tagihan` (`nomor_tagihan`),
  KEY `fk_tagihan_cabang` (`cabang_id`),
  KEY `fk_tagihan_siswa` (`siswa_id`),
  KEY `fk_tagihan_daftar` (`pendaftaran_id`),
  CONSTRAINT `fk_tagihan_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_tagihan_daftar` FOREIGN KEY (`pendaftaran_id`) REFERENCES `pendaftaran_paket` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_tagihan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tagihan`
--

LOCK TABLES `tagihan` WRITE;
/*!40000 ALTER TABLE `tagihan` DISABLE KEYS */;
INSERT INTO `tagihan` VALUES (1,1,'INV-PST-2026-001',1,1,2400000.00,2400000.00,'2026-12-03','lunas','2026-12-13 07:07:55'),(2,1,'INV-PST-2026-002',2,2,3600000.00,3600000.00,'2026-12-05','lunas','2026-12-13 07:07:55'),(3,1,'INV-PST-2026-003',3,3,1200000.00,600000.00,'2026-12-07','sebagian','2026-12-13 07:07:55'),(4,1,'INV-PST-2026-004',4,4,950000.00,0.00,'2026-12-18','belum_lunas','2026-12-13 07:07:55'),(5,1,'INV-PST-2026-005',5,5,2400000.00,2400000.00,'2026-11-10','lunas','2026-12-13 07:07:55'),(6,1,'INV-PST-2026-006',6,6,3600000.00,3600000.00,'2026-11-18','lunas','2026-12-13 07:07:55'),(7,1,'INV-PST-2026-007',7,7,1200000.00,1200000.00,'2026-10-12','lunas','2026-12-13 07:07:55'),(8,1,'INV-PST-2026-008',8,8,3600000.00,3600000.00,'2026-10-20','lunas','2026-12-13 07:07:55'),(9,2,'INV-CB1-2026-001',10,9,850000.00,850000.00,'2026-12-04','lunas','2026-12-13 07:07:55'),(10,2,'INV-CB1-2026-002',11,10,1050000.00,1050000.00,'2026-12-06','lunas','2026-12-13 07:07:55'),(11,2,'INV-CB1-2026-003',12,11,1350000.00,1350000.00,'2026-12-09','lunas','2026-12-13 07:07:55'),(12,2,'INV-CB1-2026-004',13,12,1050000.00,500000.00,'2026-12-17','sebagian','2026-12-13 07:07:55'),(13,2,'INV-CB1-2026-005',14,13,1350000.00,1350000.00,'2026-11-14','lunas','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `tagihan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tahun_ajaran`
--

DROP TABLE IF EXISTS `tahun_ajaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tahun_ajaran` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `label` varchar(30) NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `tanggal_selesai` date NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 0,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unik_cabang_tahun` (`cabang_id`,`label`),
  CONSTRAINT `fk_ta_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tahun_ajaran`
--

LOCK TABLES `tahun_ajaran` WRITE;
/*!40000 ALTER TABLE `tahun_ajaran` DISABLE KEYS */;
INSERT INTO `tahun_ajaran` VALUES (1,1,'2026/2027 Ganjil','2026-07-01','2026-12-31',1,'2026-12-13 07:07:54'),(2,2,'2026/2027 Ganjil','2026-07-01','2026-12-31',1,'2026-12-13 07:07:55');
/*!40000 ALTER TABLE `tahun_ajaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tutor`
--

DROP TABLE IF EXISTS `tutor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `tutor` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cabang_id` int(10) unsigned NOT NULL,
  `pengguna_id` int(10) unsigned DEFAULT NULL,
  `nip` varchar(30) NOT NULL,
  `nama_lengkap` varchar(120) NOT NULL,
  `telepon` varchar(30) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `status_kepegawaian` enum('tetap','kontrak','tidak_tetap') NOT NULL DEFAULT 'tidak_tetap',
  `tarif_per_sesi` decimal(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` tinyint(1) NOT NULL DEFAULT 1,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `nip` (`nip`),
  KEY `fk_tutor_cabang` (`cabang_id`),
  KEY `fk_tutor_pengguna` (`pengguna_id`),
  CONSTRAINT `fk_tutor_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`),
  CONSTRAINT `fk_tutor_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tutor`
--

LOCK TABLES `tutor` WRITE;
/*!40000 ALTER TABLE `tutor` DISABLE KEYS */;
INSERT INTO `tutor` VALUES (1,1,NULL,'TUT-PST-001','Mr. Jonathan Lee','081290001001','jonathan@edua.id','tetap',175000.00,1,'2026-12-13 07:07:55'),(2,1,NULL,'TUT-PST-002','Ms. Clara Wijaya','081290001002','clara@edua.id','tetap',165000.00,1,'2026-12-13 07:07:55'),(3,1,NULL,'TUT-PST-003','Mr. Reza Mahendra','081290001003','reza@edua.id','tidak_tetap',140000.00,1,'2026-12-13 07:07:55'),(4,1,NULL,'TUT-PST-004','Ms. Tania Saputri','081290001004','tania@edua.id','tidak_tetap',135000.00,1,'2026-12-13 07:07:55'),(5,2,NULL,'TUT-CB1-001','Ms. Dinda Permata','081390001001','dinda@edua.id','tetap',110000.00,1,'2026-12-13 07:07:55'),(6,2,NULL,'TUT-CB1-002','Mr. Fajar Nugroho','081390001002','fajar@edua.id','tidak_tetap',100000.00,1,'2026-12-13 07:07:55');
/*!40000 ALTER TABLE `tutor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ulasan_sesi`
--

DROP TABLE IF EXISTS `ulasan_sesi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ulasan_sesi` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `sesi_id` bigint(20) unsigned DEFAULT NULL,
  `siswa_id` int(10) unsigned DEFAULT NULL,
  `tutor_id` int(10) unsigned DEFAULT NULL,
  `arah_ulasan` enum('siswa_ke_tutor','tutor_ke_siswa') NOT NULL DEFAULT 'tutor_ke_siswa',
  `rating` tinyint(3) unsigned NOT NULL DEFAULT 5,
  `komentar` text NOT NULL,
  `dibuat_pada` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_ulasan_sesi` (`sesi_id`),
  KEY `fk_ulasan_siswa` (`siswa_id`),
  KEY `fk_ulasan_tutor` (`tutor_id`),
  CONSTRAINT `fk_ulasan_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_tutor` FOREIGN KEY (`tutor_id`) REFERENCES `tutor` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ulasan_sesi`
--

LOCK TABLES `ulasan_sesi` WRITE;
/*!40000 ALTER TABLE `ulasan_sesi` DISABLE KEYS */;
INSERT INTO `ulasan_sesi` VALUES (1,1,1,1,'siswa_ke_tutor',5,'Penjelasan Mr. Jonathan sangat runtut dan mudah dipahami.','2026-12-13 07:07:55'),(2,1,1,1,'tutor_ke_siswa',5,'Raka aktif berdiskusi dan peningkatan skor listening cepat.','2026-12-13 07:07:55'),(3,4,4,4,'siswa_ke_tutor',4,'Sesi speaking interaktif dan menyenangkan.','2026-12-13 07:07:55'),(4,8,12,5,'tutor_ke_siswa',5,'Rafi sangat antusias mengerjakan soal pecahan bilingual.','2026-12-13 07:07:55'),(5,8,12,5,'siswa_ke_tutor',5,'Ms. Dinda sabar dan membuat kelas terasa menyenangkan.','2026-12-13 07:07:55');
/*!40000 ALTER TABLE `ulasan_sesi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'edua_management'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-13 16:27:18
