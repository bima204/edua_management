-- ============================================================================
-- EduA Management — Migrasi 04: Ekosistem 3 Produk
-- 1. kunci_api            : autentikasi server-to-server (Landing Page & EduA Exam)
-- 2. hasil_ujian_eksternal: webhook skor TOEFL / Placement Test dari EduA Exam
-- ============================================================================

USE `edua_management`;

CREATE TABLE IF NOT EXISTS `kunci_api` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `nama_integrasi` VARCHAR(100) NOT NULL,
  `layanan` ENUM('landing_page','edua_exam','lainnya') NOT NULL DEFAULT 'edua_exam',
  `api_key` VARCHAR(80) NOT NULL UNIQUE,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `terakhir_dipakai` TIMESTAMP NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hasil_ujian_eksternal` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NULL,
  `siswa_id` INT UNSIGNED NULL,
  `prospek_id` INT UNSIGNED NULL,
  `referensi_exam` VARCHAR(80) NULL UNIQUE,
  `nama_peserta` VARCHAR(120) NOT NULL,
  `email_peserta` VARCHAR(120) NULL,
  `nama_ujian` VARCHAR(120) NOT NULL DEFAULT 'TOEFL ITP',
  `skor_listening` INT NULL,
  `skor_structure` INT NULL,
  `skor_reading` INT NULL,
  `skor_total` INT NOT NULL,
  `level_cefr` VARCHAR(10) NULL,
  `url_sertifikat` VARCHAR(255) NULL,
  `selesai_pada` DATETIME NULL,
  `diterima_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_exam_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_exam_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_exam_prospek` FOREIGN KEY (`prospek_id`) REFERENCES `prospek`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
