-- ============================================================================
-- EduA Management — Migrasi 06: Presensi & Rekap Staf/Tutor (Non-GPS)
-- Pencatatan kehadiran harian sederhana yang direkap oleh Admin cabang.
-- ============================================================================

USE `edua_management`;

CREATE TABLE IF NOT EXISTS `rekap_presensi_staf` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `nama_pegawai` VARCHAR(120) NOT NULL,
  `jabatan` ENUM('tutor','staf','admin') NOT NULL DEFAULT 'tutor',
  `tanggal` DATE NOT NULL,
  `status` ENUM('hadir','izin','sakit','alpha') NOT NULL DEFAULT 'hadir',
  `jam_masuk` VARCHAR(10) NULL,
  `jam_pulang` VARCHAR(10) NULL,
  `catatan` VARCHAR(255) NULL,
  `dicatat_oleh` INT UNSIGNED NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_presensi_cabang_tgl` (`cabang_id`, `tanggal`),
  CONSTRAINT `fk_rekap_presensi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rekap_presensi_pencatat` FOREIGN KEY (`dicatat_oleh`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
