-- ============================================================================
-- EduA Management — Skema Database (Bahasa Indonesia)
-- MySQL / MariaDB InnoDB (XAMPP / phpMyAdmin, utf8mb4_unicode_ci)
-- Semua nominal uang memakai DECIMAL(15,2) untuk akurasi akuntansi penuh.
-- ============================================================================

DROP DATABASE IF EXISTS `edua_management`;
CREATE DATABASE `edua_management`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `edua_management`;

SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. FONDASI, AUTENTIKASI, HAK AKSES & ORGANISASI
-- ----------------------------------------------------------------------------

CREATE TABLE `cabang` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `kode` VARCHAR(20) NOT NULL UNIQUE,
  `nama` VARCHAR(120) NOT NULL,
  `alamat` TEXT NULL,
  `telepon` VARCHAR(30) NULL,
  `zona_waktu` VARCHAR(50) NOT NULL DEFAULT 'Asia/Jakarta',
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `diperbarui_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `peran` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `kode` VARCHAR(40) NOT NULL UNIQUE,
  `nama` VARCHAR(80) NOT NULL,
  `deskripsi` VARCHAR(255) NULL,
  `peran_sistem` TINYINT(1) NOT NULL DEFAULT 0,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `izin_peran` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `peran_id` INT UNSIGNED NOT NULL,
  `modul` VARCHAR(60) NOT NULL,
  `bisa_lihat` TINYINT(1) NOT NULL DEFAULT 0,
  `bisa_tambah` TINYINT(1) NOT NULL DEFAULT 0,
  `bisa_ubah` TINYINT(1) NOT NULL DEFAULT 0,
  `bisa_hapus` TINYINT(1) NOT NULL DEFAULT 0,
  `bisa_setujui` TINYINT(1) NOT NULL DEFAULT 0,
  `bisa_ekspor` TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY `unik_peran_modul` (`peran_id`, `modul`),
  CONSTRAINT `fk_izin_peran` FOREIGN KEY (`peran_id`) REFERENCES `peran`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pengguna` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NULL,
  `peran_id` INT UNSIGNED NOT NULL,
  `kode_pegawai` VARCHAR(30) NULL UNIQUE,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `telepon` VARCHAR(30) NULL,
  `kata_sandi` VARCHAR(255) NOT NULL,
  `url_avatar` VARCHAR(255) NULL,
  `status_kepegawaian` ENUM('tetap','kontrak','tidak_tetap','non_pegawai') NOT NULL DEFAULT 'non_pegawai',
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `login_terakhir` TIMESTAMP NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `diperbarui_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_pengguna_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pengguna_peran` FOREIGN KEY (`peran_id`) REFERENCES `peran`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `log_audit` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `pengguna_id` INT UNSIGNED NULL,
  `cabang_id` INT UNSIGNED NULL,
  `modul` VARCHAR(60) NOT NULL,
  `aksi` VARCHAR(40) NOT NULL,
  `tipe_entitas` VARCHAR(60) NULL,
  `id_entitas` VARCHAR(60) NULL,
  `keterangan` VARCHAR(255) NULL,
  `data_lama_json` LONGTEXT NULL,
  `data_baru_json` LONGTEXT NULL,
  `alamat_ip` VARCHAR(45) NULL,
  `browser` VARCHAR(255) NULL,
  `sistem_operasi` VARCHAR(80) NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_audit_modul_tanggal` (`modul`, `dibuat_pada`),
  CONSTRAINT `fk_audit_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pengaturan_aplikasi` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NULL,
  `kunci` VARCHAR(80) NOT NULL,
  `nilai` LONGTEXT NULL,
  `diperbarui_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unik_cabang_kunci` (`cabang_id`, `kunci`),
  CONSTRAINT `fk_pengaturan_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. CRM, MASTER AKADEMIK, SISWA & TUTOR
-- ----------------------------------------------------------------------------

CREATE TABLE `sumber_prospek` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(80) NOT NULL UNIQUE,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tahun_ajaran` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `label` VARCHAR(30) NOT NULL,
  `tanggal_mulai` DATE NOT NULL,
  `tanggal_selesai` DATE NOT NULL,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 0,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unik_cabang_tahun` (`cabang_id`, `label`),
  CONSTRAINT `fk_ta_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `mata_pelajaran` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `kode` VARCHAR(20) NOT NULL,
  `nama` VARCHAR(100) NOT NULL,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY `unik_cabang_mapel` (`cabang_id`, `kode`),
  CONSTRAINT `fk_mapel_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `program_belajar` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `nama` VARCHAR(120) NOT NULL,
  `honor_default_tutor` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `deskripsi` TEXT NULL,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT `fk_program_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `paket_belajar` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `program_id` INT UNSIGNED NOT NULL,
  `mapel_id` INT UNSIGNED NULL,
  `nama` VARCHAR(120) NOT NULL,
  `tipe_tagihan` ENUM('kuota','bulanan','intensif') NOT NULL DEFAULT 'kuota',
  `jumlah_sesi` INT UNSIGNED NOT NULL DEFAULT 8,
  `masa_berlaku_hari` INT UNSIGNED NOT NULL DEFAULT 30,
  `harga` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `tipe_bagi_hasil_tutor` ENUM('nominal','persen') NOT NULL DEFAULT 'nominal',
  `nilai_bagi_hasil_tutor` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT `fk_paket_program` FOREIGN KEY (`program_id`) REFERENCES `program_belajar`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_paket_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mata_pelajaran`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `siswa` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `pengguna_id` INT UNSIGNED NULL,
  `nis` VARCHAR(30) NOT NULL UNIQUE,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `telepon` VARCHAR(30) NULL,
  `telepon_wali` VARCHAR(30) NULL,
  `email` VARCHAR(120) NULL,
  `asal_sekolah` VARCHAR(120) NULL,
  `jenjang_kelas` VARCHAR(30) NULL,
  `kode_akses_wali` VARCHAR(6) NULL,
  `status` ENUM('aktif','cuti','alumni','nonaktif') NOT NULL DEFAULT 'aktif',
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_siswa_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_siswa_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tutor` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `pengguna_id` INT UNSIGNED NULL,
  `nip` VARCHAR(30) NOT NULL UNIQUE,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `telepon` VARCHAR(30) NULL,
  `email` VARCHAR(120) NULL,
  `status_kepegawaian` ENUM('tetap','kontrak','tidak_tetap') NOT NULL DEFAULT 'tidak_tetap',
  `tarif_per_sesi` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_tutor_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_tutor_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `prospek` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `sumber_id` INT UNSIGNED NULL,
  `penanggung_jawab_id` INT UNSIGNED NULL,
  `nama_lengkap` VARCHAR(120) NOT NULL,
  `telepon` VARCHAR(30) NOT NULL,
  `email` VARCHAR(120) NULL,
  `minat_mapel` VARCHAR(100) NULL,
  `tahap` ENUM('baru','dihubungi','jadwal_trial','selesai_trial','bergabung','batal') NOT NULL DEFAULT 'baru',
  `jadwal_followup` DATETIME NULL,
  `jadwal_trial` DATETIME NULL,
  `siswa_id` INT UNSIGNED NULL,
  `catatan` TEXT NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_prospek_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_prospek_sumber` FOREIGN KEY (`sumber_id`) REFERENCES `sumber_prospek`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_prospek_pj` FOREIGN KEY (`penanggung_jawab_id`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_prospek_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. PENJADWALAN, PENGGANTI TUTOR (SUBSTITUTE) & PRESENSI HIBRIDA
-- ----------------------------------------------------------------------------

CREATE TABLE `sesi_kelas` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `siswa_id` INT UNSIGNED NULL,
  `mapel_id` INT UNSIGNED NOT NULL,
  `tutor_utama_id` INT UNSIGNED NOT NULL,
  `tutor_aktual_id` INT UNSIGNED NOT NULL,
  `nama_lokasi` VARCHAR(120) NULL,
  `waktu_mulai` DATETIME NOT NULL,
  `waktu_selesai` DATETIME NOT NULL,
  `nominal_honor` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `status` ENUM('terjadwal','berlangsung','selesai','tidak_hadir','izin','dibatalkan') NOT NULL DEFAULT 'terjadwal',
  `catatan` TEXT NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_sesi_waktu_mulai` (`waktu_mulai`),
  CONSTRAINT `fk_sesi_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_sesi_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_sesi_mapel` FOREIGN KEY (`mapel_id`) REFERENCES `mata_pelajaran`(`id`),
  CONSTRAINT `fk_sesi_tutor_utama` FOREIGN KEY (`tutor_utama_id`) REFERENCES `tutor`(`id`),
  CONSTRAINT `fk_sesi_tutor_aktual` FOREIGN KEY (`tutor_aktual_id`) REFERENCES `tutor`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pengajuan_pengganti` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `sesi_id` BIGINT UNSIGNED NOT NULL,
  `tutor_asal_id` INT UNSIGNED NOT NULL,
  `tutor_pengganti_id` INT UNSIGNED NULL,
  `mode_bagi_honor` ENUM('alih_penuh','persentase_kustom') NOT NULL DEFAULT 'alih_penuh',
  `persen_pengganti` DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  `alasan` VARCHAR(255) NOT NULL,
  `status` ENUM('menunggu','diterima','ditolak','selesai') NOT NULL DEFAULT 'menunggu',
  `disetujui_oleh` INT UNSIGNED NULL,
  `selesai_pada` DATETIME NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_ganti_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ganti_asal` FOREIGN KEY (`tutor_asal_id`) REFERENCES `tutor`(`id`),
  CONSTRAINT `fk_ganti_pengganti` FOREIGN KEY (`tutor_pengganti_id`) REFERENCES `tutor`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ganti_approver` FOREIGN KEY (`disetujui_oleh`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `area_presensi` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `nama_area` VARCHAR(100) NOT NULL,
  `latitude` DECIMAL(10,7) NOT NULL,
  `longitude` DECIMAL(10,7) NOT NULL,
  `radius_meter` INT UNSIGNED NOT NULL DEFAULT 100,
  `keterangan` VARCHAR(255) NULL,
  CONSTRAINT `fk_area_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. KEUANGAN, PAYMENT GATEWAY & AKUNTANSI DOUBLE-ENTRY ANTI-BUG
-- ----------------------------------------------------------------------------

CREATE TABLE `pendaftaran_paket` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `siswa_id` INT UNSIGNED NOT NULL,
  `paket_id` INT UNSIGNED NOT NULL,
  `total_sesi` INT UNSIGNED NOT NULL,
  `sisa_sesi` INT UNSIGNED NOT NULL,
  `tanggal_kadaluarsa` DATE NULL,
  `status` ENUM('aktif','kadaluarsa','selesai','dibatalkan') NOT NULL DEFAULT 'aktif',
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_daftar_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_daftar_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`),
  CONSTRAINT `fk_daftar_paket` FOREIGN KEY (`paket_id`) REFERENCES `paket_belajar`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tagihan` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `nomor_tagihan` VARCHAR(40) NOT NULL UNIQUE,
  `siswa_id` INT UNSIGNED NOT NULL,
  `pendaftaran_id` BIGINT UNSIGNED NULL,
  `total_tagihan` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `total_dibayar` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `jatuh_tempo` DATE NOT NULL,
  `status` ENUM('belum_lunas','sebagian','lunas','kadaluarsa','batal') NOT NULL DEFAULT 'belum_lunas',
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_tagihan_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_tagihan_siswa` FOREIGN KEY (`siswa_id`) REFERENCES `siswa`(`id`),
  CONSTRAINT `fk_tagihan_daftar` FOREIGN KEY (`pendaftaran_id`) REFERENCES `pendaftaran_paket`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pembayaran` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `tagihan_id` BIGINT UNSIGNED NOT NULL,
  `metode` ENUM('qris_dinamis','virtual_account','transfer_manual','tunai') NOT NULL DEFAULT 'tunai',
  `referensi_gateway` VARCHAR(100) NULL UNIQUE,
  `url_bukti` VARCHAR(255) NULL,
  `nominal` DECIMAL(15,2) NOT NULL,
  `status` ENUM('menunggu','terverifikasi','ditolak') NOT NULL DEFAULT 'menunggu',
  `diverifikasi_oleh` INT UNSIGNED NULL,
  `dibayar_pada` DATETIME NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_bayar_tagihan` FOREIGN KEY (`tagihan_id`) REFERENCES `tagihan`(`id`),
  CONSTRAINT `fk_bayar_verifikator` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `bagan_akun` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `induk_id` INT UNSIGNED NULL,
  `kode_akun` VARCHAR(30) NOT NULL,
  `nama_akun` VARCHAR(120) NOT NULL,
  `tipe_akun` ENUM('aset','kewajiban','modal','pendapatan','beban') NOT NULL,
  `saldo_normal` ENUM('debet','kredit') NOT NULL,
  `is_header` TINYINT(1) NOT NULL DEFAULT 0,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY `unik_cabang_akun` (`cabang_id`, `kode_akun`),
  CONSTRAINT `fk_akun_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_akun_induk` FOREIGN KEY (`induk_id`) REFERENCES `bagan_akun`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `jurnal_umum` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `cabang_id` INT UNSIGNED NOT NULL,
  `nomor_referensi` VARCHAR(40) NOT NULL UNIQUE,
  `tanggal_jurnal` DATE NOT NULL,
  `modul_sumber` VARCHAR(40) NOT NULL,
  `id_sumber` VARCHAR(60) NULL,
  `keterangan` VARCHAR(255) NOT NULL,
  `total_debet` DECIMAL(15,2) NOT NULL,
  `total_kredit` DECIMAL(15,2) NOT NULL,
  `dibuat_oleh` INT UNSIGNED NULL,
  `dibuat_pada` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `chk_jurnal_seimbang` CHECK (`total_debet` = `total_kredit` AND `total_debet` > 0),
  CONSTRAINT `fk_jurnal_cabang` FOREIGN KEY (`cabang_id`) REFERENCES `cabang`(`id`),
  CONSTRAINT `fk_jurnal_pembuat` FOREIGN KEY (`dibuat_oleh`) REFERENCES `pengguna`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `detail_jurnal` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `jurnal_id` BIGINT UNSIGNED NOT NULL,
  `akun_id` INT UNSIGNED NOT NULL,
  `debet` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `kredit` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `catatan` VARCHAR(255) NULL,
  CONSTRAINT `fk_dj_jurnal` FOREIGN KEY (`jurnal_id`) REFERENCES `jurnal_umum`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dj_akun` FOREIGN KEY (`akun_id`) REFERENCES `bagan_akun`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `komponen_gaji` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(100) NOT NULL,
  `tipe` ENUM('pendapatan','potongan') NOT NULL DEFAULT 'pendapatan',
  `sumber_hitung` ENUM('tetap','jumlah_presensi','sesi_mengajar','komisi_program') NOT NULL DEFAULT 'tetap',
  `nominal_default` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
