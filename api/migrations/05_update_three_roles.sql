-- ============================================================================
-- EduA Management — Migrasi 05: Standarisasi 3 Role Internal
-- 1. owner        : Pemilik (akses penuh & bebas pindah/pantau semua cabang + pusat)
-- 2. admin_pusat  : Admin Pusat (terkunci di cabang pusat)
-- 3. admin_cabang : Admin Cabang (terkunci di cabang masing-masing)
-- ============================================================================

USE `edua_management`;

INSERT INTO `peran` (`kode`, `nama`, `deskripsi`, `peran_sistem`) VALUES
  ('owner', 'Owner', 'Pemilik — akses penuh, memantau & berpindah antar pusat dan semua cabang', 1),
  ('admin_pusat', 'Admin Pusat', 'Mengelola operasional kantor pusat', 1),
  ('admin_cabang', 'Admin Cabang', 'Mengelola operasional satu cabang tertentu', 1)
ON DUPLICATE KEY UPDATE
  `nama` = VALUES(`nama`),
  `deskripsi` = VALUES(`deskripsi`);

-- Pastikan akun admin utama menjadi Owner agar bisa pindah/pantau semua cabang
SET @owner_role_id = (SELECT `id` FROM `peran` WHERE `kode` = 'owner' LIMIT 1);
UPDATE `pengguna` SET `peran_id` = @owner_role_id WHERE `email` = 'admin@edua.id';

-- Hapus role lama yang tidak terpakai oleh pengguna manapun
DELETE FROM `peran`
WHERE `kode` NOT IN ('owner', 'admin_pusat', 'admin_cabang')
  AND `id` NOT IN (SELECT DISTINCT `peran_id` FROM `pengguna`);
