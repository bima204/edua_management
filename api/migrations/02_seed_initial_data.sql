-- ============================================================================
-- EduA Management — Seed Data Awal (Bahasa Indonesia)
-- Jalankan SETELAH 01_init_schema.sql
-- ============================================================================

USE `edua_management`;

INSERT INTO `cabang` (`kode`, `nama`, `alamat`, `telepon`, `zona_waktu`)
VALUES ('PUSAT', 'EduA Indonesia — Pusat', 'Jl. Pendidikan No. 1, Indonesia', '+62 812-0000-0000', 'Asia/Jakarta')
ON DUPLICATE KEY UPDATE `nama` = VALUES(`nama`);

SET @cabang_id = (SELECT `id` FROM `cabang` WHERE `kode` = 'PUSAT' LIMIT 1);

INSERT INTO `peran` (`kode`, `nama`, `deskripsi`, `peran_sistem`) VALUES
  ('super_admin', 'Super Admin', 'Akses penuh ke seluruh modul dan cabang', 1),
  ('admin', 'Admin Operasional', 'Kelola siswa, jadwal, CRM, dan presensi', 1),
  ('keuangan', 'Keuangan & Akuntansi', 'Kelola tagihan, kas/bank, payroll, dan laporan akuntansi', 1),
  ('tutor', 'Tutor / Pengajar', 'Akses portal mengajar, jadwal, jurnal, dan slip gaji', 1),
  ('siswa', 'Siswa / Wali Murid', 'Akses portal kuota belajar, tagihan, rapor, dan evaluasi', 1)
ON DUPLICATE KEY UPDATE `nama` = VALUES(`nama`);

INSERT INTO `sumber_prospek` (`nama`) VALUES
  ('Instagram'), ('WhatsApp'), ('Referral'), ('Website / Formulir Publik'), ('Datang Langsung'), ('Event / Sekolah'), ('Lainnya')
ON DUPLICATE KEY UPDATE `nama` = VALUES(`nama`);

INSERT INTO `tahun_ajaran` (`cabang_id`, `label`, `tanggal_mulai`, `tanggal_selesai`, `status_aktif`)
VALUES (@cabang_id, '2026/2027', '2026-07-01', '2027-06-30', 1)
ON DUPLICATE KEY UPDATE `status_aktif` = VALUES(`status_aktif`);

INSERT INTO `mata_pelajaran` (`cabang_id`, `kode`, `nama`) VALUES
  (@cabang_id, 'MTK', 'Matematika'),
  (@cabang_id, 'ING', 'Bahasa Inggris'),
  (@cabang_id, 'IPA', 'Ilmu Pengetahuan Alam'),
  (@cabang_id, 'IND', 'Bahasa Indonesia')
ON DUPLICATE KEY UPDATE `nama` = VALUES(`nama`);

INSERT INTO `program_belajar` (`cabang_id`, `nama`, `honor_default_tutor`, `deskripsi`) VALUES
  (@cabang_id, 'Reguler Kelompok', 50000.00, 'Kelas kelompok kecil maksimal 6 siswa'),
  (@cabang_id, 'Privat 1-on-1', 85000.00, 'Kelas privat tatap muka atau online'),
  (@cabang_id, 'Intensif Persiapan Ujian', 100000.00, 'Program intensif UTBK / Ujian Sekolah');

INSERT INTO `area_presensi` (`cabang_id`, `nama_area`, `latitude`, `longitude`, `radius_meter`, `keterangan`)
VALUES (@cabang_id, 'Kantor EduA Pusat', -7.3600000, 109.9000000, 100, 'Radius standar absensi cabang pusat');

INSERT INTO `pengaturan_aplikasi` (`cabang_id`, `kunci`, `nilai`) VALUES
  (@cabang_id, 'nama_brand', 'EduA Management'),
  (@cabang_id, 'warna_utama', '#203989'),
  (@cabang_id, 'warna_aksen', '#E41A2C'),
  (@cabang_id, 'mata_uang', 'IDR'),
  (@cabang_id, 'format_tanggal', 'dd/MM/yyyy'),
  (@cabang_id, 'format_jam', '24h'),
  (@cabang_id, 'istilah_siswa', 'Siswa'),
  (@cabang_id, 'istilah_tutor', 'Tutor'),
  (@cabang_id, 'istilah_sesi', 'Sesi'),
  (@cabang_id, 'istilah_mapel', 'Mata Pelajaran'),
  (@cabang_id, 'toleransi_terlambat_menit', '15')
ON DUPLICATE KEY UPDATE `nilai` = VALUES(`nilai`);

INSERT INTO `komponen_gaji` (`nama`, `tipe`, `sumber_hitung`, `nominal_default`) VALUES
  ('Gaji Pokok', 'pendapatan', 'tetap', 0.00),
  ('Uang Kehadiran', 'pendapatan', 'jumlah_presensi', 25000.00),
  ('Tunjangan Transport', 'pendapatan', 'jumlah_presensi', 15000.00),
  ('Fee Mengajar per Sesi', 'pendapatan', 'sesi_mengajar', 50000.00),
  ('Komisi Program', 'pendapatan', 'komisi_program', 0.00),
  ('Potongan Keterlambatan', 'potongan', 'tetap', 0.00);

INSERT INTO `bagan_akun` (`cabang_id`, `induk_id`, `kode_akun`, `nama_akun`, `tipe_akun`, `saldo_normal`, `is_header`) VALUES
  (@cabang_id, NULL, '1-00000', 'ASET', 'aset', 'debet', 1),
  (@cabang_id, NULL, '2-00000', 'KEWAJIBAN', 'kewajiban', 'kredit', 1),
  (@cabang_id, NULL, '3-00000', 'MODAL', 'modal', 'kredit', 1),
  (@cabang_id, NULL, '4-00000', 'PENDAPATAN', 'pendapatan', 'kredit', 1),
  (@cabang_id, NULL, '5-00000', 'BEBAN OPERASIONAL', 'beban', 'debet', 1),
  (@cabang_id, NULL, '1-10101', 'Kas Tunai', 'aset', 'debet', 0),
  (@cabang_id, NULL, '1-10102', 'Bank BCA / Utama', 'aset', 'debet', 0),
  (@cabang_id, NULL, '1-10103', 'Saldo Payment Gateway (QRIS/VA)', 'aset', 'debet', 0),
  (@cabang_id, NULL, '1-10201', 'Piutang Siswa', 'aset', 'debet', 0),
  (@cabang_id, NULL, '2-10101', 'Pendapatan Diterima Dimuka', 'kewajiban', 'kredit', 0),
  (@cabang_id, NULL, '3-10101', 'Modal Disetor', 'modal', 'kredit', 0),
  (@cabang_id, NULL, '4-10101', 'Pendapatan Jasa Bimbel', 'pendapatan', 'kredit', 0),
  (@cabang_id, NULL, '4-10201', 'Pendapatan Lain-Lain (Buku/Modul)', 'pendapatan', 'kredit', 0),
  (@cabang_id, NULL, '5-10101', 'Beban Gaji Karyawan Tetap', 'beban', 'debet', 0),
  (@cabang_id, NULL, '5-10102', 'Beban Honor Tutor Tidak Tetap', 'beban', 'debet', 0),
  (@cabang_id, NULL, '5-10201', 'Beban Operasional & Utilitas', 'beban', 'debet', 0)
ON DUPLICATE KEY UPDATE `nama_akun` = VALUES(`nama_akun`);

UPDATE `bagan_akun` c JOIN `bagan_akun` p ON p.`cabang_id` = c.`cabang_id` AND p.`kode_akun` = '1-00000' SET c.`induk_id` = p.`id` WHERE c.`kode_akun` LIKE '1-1%';
UPDATE `bagan_akun` c JOIN `bagan_akun` p ON p.`cabang_id` = c.`cabang_id` AND p.`kode_akun` = '2-00000' SET c.`induk_id` = p.`id` WHERE c.`kode_akun` LIKE '2-1%';
UPDATE `bagan_akun` c JOIN `bagan_akun` p ON p.`cabang_id` = c.`cabang_id` AND p.`kode_akun` = '3-00000' SET c.`induk_id` = p.`id` WHERE c.`kode_akun` LIKE '3-1%';
UPDATE `bagan_akun` c JOIN `bagan_akun` p ON p.`cabang_id` = c.`cabang_id` AND p.`kode_akun` = '4-00000' SET c.`induk_id` = p.`id` WHERE c.`kode_akun` LIKE '4-1%';
UPDATE `bagan_akun` c JOIN `bagan_akun` p ON p.`cabang_id` = c.`cabang_id` AND p.`kode_akun` = '5-00000' SET c.`induk_id` = p.`id` WHERE c.`kode_akun` LIKE '5-1%';
