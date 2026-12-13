import { pool } from '../database.js';

export async function getDashboardSummary(_req, res) {
  try {
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM siswa WHERE status = 'aktif') AS siswa_aktif,
        (SELECT COUNT(*) FROM tutor WHERE status_aktif = 1) AS tutor_aktif,
        (SELECT COUNT(*) FROM prospek WHERE tahap NOT IN ('bergabung','batal')) AS prospek_terbuka,
        (SELECT COUNT(*) FROM sesi_kelas WHERE DATE(waktu_mulai) = CURDATE()) AS sesi_hari_ini,
        (SELECT COUNT(*) FROM pengajuan_pengganti WHERE status = 'menunggu') AS pengajuan_pengganti,
        (SELECT COUNT(*) FROM mata_pelajaran WHERE status_aktif = 1) AS mapel_aktif,
        (SELECT COUNT(*) FROM program_belajar WHERE status_aktif = 1) AS program_aktif,
        (SELECT COUNT(*) FROM bagan_akun WHERE is_header = 0 AND status_aktif = 1) AS akun_aktif,
        (SELECT COALESCE(SUM(total_tagihan - total_dibayar), 0) FROM tagihan WHERE status IN ('belum_lunas','sebagian')) AS total_tunggakan
    `);

    const [programs] = await pool.query(
      'SELECT id, nama AS name, honor_default_tutor AS default_tutor_fee, status_aktif AS is_active FROM program_belajar ORDER BY id ASC'
    );
    const [leadSources] = await pool.query(
      'SELECT id, nama AS name, status_aktif AS is_active FROM sumber_prospek ORDER BY id ASC'
    );

    return res.json({
      kpis: {
        activeStudents: Number(counts?.siswa_aktif ?? 0),
        activeTutors: Number(counts?.tutor_aktif ?? 0),
        openLeads: Number(counts?.prospek_terbuka ?? 0),
        todaySessions: Number(counts?.sesi_hari_ini ?? 0),
        pendingSubstitutes: Number(counts?.pengajuan_pengganti ?? 0),
        activeSubjects: Number(counts?.mapel_aktif ?? 0),
        activePrograms: Number(counts?.program_aktif ?? 0),
        activeCoaAccounts: Number(counts?.akun_aktif ?? 0),
        outstandingAmount: Number(counts?.total_tunggakan ?? 0),
      },
      programs,
      leadSources,
    });
  } catch (err) {
    console.error('[DASHBOARD] summary error:', err);
    return res.status(500).json({ message: 'Gagal memuat ringkasan dashboard dari MySQL.' });
  }
}
