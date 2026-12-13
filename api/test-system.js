// Automated smoke test sesuai tech.md — verifikasi koneksi MySQL, tabel, dan integritas jurnal
import { pool } from './database.js';

async function runTests() {
  console.log('=== EduA Management Automated Smoke Test ===');
  const [tables] = await pool.query('SHOW TABLES');
  console.log(`[OK] Total tabel MySQL aktif: ${tables.length}`);

  const [unbalanced] = await pool.query(
    'SELECT id, nomor_referensi, total_debet, total_kredit FROM jurnal_umum WHERE total_debet != total_kredit'
  );
  if (unbalanced.length > 0) {
    console.error('[FAIL] Ditemukan jurnal tidak seimbang:', unbalanced);
    process.exit(1);
  }
  console.log('[OK] Invariant jurnal_umum: 100% SEIMBANG (0 jurnal berat sebelah)');

  const [dupYears] = await pool.query(
    'SELECT cabang_id, label, COUNT(*) c FROM tahun_ajaran GROUP BY cabang_id, label HAVING c > 1'
  );
  if (dupYears.length > 0) {
    console.error('[FAIL] Ditemukan tahun_ajaran duplikat:', dupYears);
    process.exit(1);
  }
  console.log('[OK] Validasi tahun_ajaran: 0 duplikat');

  const [[counts]] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM pengguna) AS pengguna,
       (SELECT COUNT(*) FROM bagan_akun) AS akun,
       (SELECT COUNT(*) FROM barang_inventaris) AS barang,
       (SELECT COUNT(*) FROM hari_libur) AS libur`
  );
  console.log('[OK] Ringkasan data:', counts);
  console.log('=== SEMUA CHECK LULUS ===');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('[FAIL]', err.message);
  process.exit(1);
});
