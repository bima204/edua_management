-- ============================================================================
-- EduA Management — Migrasi 03: Modul Lanjutan (Bahasa Indonesia)
-- Inventaris/Stok, Penjualan Lain (Other Income), Hari Libur, Two-Way Reviews,
-- Presensi Staf GPS, & Pengumuman.
-- ============================================================================

USE `edua_management`;

CREATE TABLE IF NOT EXISTS `barang_inventaris` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `kode_barang` VARCHAR(30) NOT NULL,
  `nama_barang` VARCHAR(120) NOT NULL,
  `kategori` VARCHAR(60) NOT NULL DEFAULT 'Modul / Buku',
  `harga_jual` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `stok` INT NOT NULL DEFAULT 0,
  `batas_minimum` INT NOT NULL DEFAULT 5,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unik_cabang_barang` (`cabang_id`, `kode_barang`),
  CONSTRAINT `fk_barang_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `penjualan_lain` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `barang_id` INT UNSIGNED NOT NULL,
  `siswa_id` INT UNSIGNED NULL,
  `jumlah` INT UNSIGNED NOT NULL DEFAULT 1,
  `harga_satuan` DECIMAL(15,2) NOT NULL,
  `total_nominal` DECIMAL(15,2) NOT NULL,
  `metode` ENUM('tunai','transfer_manual','qris_dinamis') NOT NULL DEFAULT 'tunai',
  `keterangan` VARCHAR(255) NULL,
  `dijual_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_jual_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_jual_barang` FOREIGN KEY (`barang_id`) REFERENCES `barang_inventaris`(`id`),
  CONSTRAINT `fk_jual_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hari_libur` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `tanggal` DATE NOT NULL,
  `nama_libur` VARCHAR(120) NOT NULL,
  `sumber` VARCHAR(40) NOT NULL DEFAULT 'Lembaga',
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unik_cabang_libur` (`cabang_id`, `tanggal`),
  CONSTRAINT `fk_libur_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ulasan_sesi` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `sesi_id` BIGINT UNSIGNED NULL,
  `siswa_id` INT UNSIGNED NULL,
  `tutor_id` INT UNSIGNED NULL,
  `arah_ulasan` ENUM('siswa_ke_tutor','tutor_ke_siswa') NOT NULL DEFAULT 'tutor_ke_siswa',
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `komentar` TEXT NOT NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_ulasan_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_tutor` FOREIGN KEY (`tutor_id`) REFERENCES `tutor`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `presensi_pegawai` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `pengguna_id` INT UNSIGNED NOT NULL,
  `area_id` INT UNSIGNED NULL,
  `jenis` ENUM('masuk','pulang','khusus') NOT NULL DEFAULT 'masuk',
  `latitude` DECIMAL(10,7) NULL,
  `longitude` DECIMAL(10,7) NULL,
  `jarak_meter` INT NULL,
  `dalam_radius` TINYINT(1) NOT NULL DEFAULT 1,
  `catatan` VARCHAR(255) NULL,
  `dicatat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_pp_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pp_area` FOREIGN KEY (`area_id`) REFERENCES `area_presensi`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pengumuman` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `judul` VARCHAR(140) NOT NULL,
  `isi` TEXT NOT NULL,
  `audiens` ENUM('semua','staf','tutor','siswa') NOT NULL DEFAULT 'semua',
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_pengumuman_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed awal barang inventaris & hari libur contoh
SET @cb = (SELECT `id` FROM `cabang` WHERE `kode` = 'PUSAT' LIMIT 1);

INSERT INTO `barang_inventaris` (`cabang_id`, `kode_barang`, `nama_barang`, `kategori`, `harga_jual`, `stok`, `batas_minimum`) VALUES
  (@cb, 'MOD-MTK-01', 'Modul Matematika EduA', 'Modul / Buku', 65000.00, 25, 5),
  (@cb, 'MOD-ING-01', 'Workbook English EduA', 'Modul / Buku', 70000.00, 18, 5),
  (@cb, 'SRG-EDUA', 'Seragam Kaos EduA', 'Seragam', 120000.00, 4, 5)
ON DUPLICATE KEY UPDATE `nama_barang` = VALUES(`nama_barang`);

INSERT INTO `hari_libur` (`cabang_id`, `tanggal`, `nama_libur`, `sumber`) VALUES
  (@cb, '2026-12-25', 'Hari Raya Natal', 'Nasional'),
  (@cb, '2027-01-01', 'Tahun Baru Masehi', 'Nasional')
ON DUPLICATE KEY UPDATE `nama_libur` = VALUES(`nama_libur`);
