-- ============================================================================
-- EduA Management — Migrasi 07: Tabel Integrasi Hasil Ujian (EduA Exam)
-- Pola Hybrid: Push real-time (Webhook) + Pull sync ulang.
-- Unique key (nomor_induk, external_session_id) menjamin UPSERT aman.
-- ============================================================================

USE `edua_management`;

CREATE TABLE IF NOT EXISTS `exam_results` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `external_session_id` INT NULL,
  `session_name` VARCHAR(120) NULL,
  `nomor_induk` VARCHAR(60) NOT NULL,
  `nama_lengkap` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NULL,
  `raw_listening` INT NOT NULL DEFAULT 0,
  `raw_structure` INT NOT NULL DEFAULT 0,
  `raw_reading` INT NOT NULL DEFAULT 0,
  `skala_listening` INT NOT NULL DEFAULT 0,
  `skala_structure` INT NOT NULL DEFAULT 0,
  `skala_reading` INT NOT NULL DEFAULT 0,
  `total_skor_toefl` INT NOT NULL,
  `level_cefr` VARCHAR(16) NULL,
  `submitted_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_exam_results_nomor_induk` (`nomor_induk`),
  UNIQUE KEY `unik_exam_results_nomor_sesi` (`nomor_induk`, `external_session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
