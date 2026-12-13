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

    // Data tren arus kas REAL dari jurnal_umum + detail_jurnal (6 bulan terakhir)
    const [cashflow] = await pool.query(`
      SELECT
        DATE_FORMAT(ju.tanggal_jurnal, '%Y-%m') AS bulan_key,
        DATE_FORMAT(ju.tanggal_jurnal, '%b %y') AS bulan,
        COALESCE(SUM(CASE WHEN ba.tipe_akun = 'pendapatan' THEN dj.kredit - dj.debet ELSE 0 END), 0) AS pemasukan,
        COALESCE(SUM(CASE WHEN ba.tipe_akun = 'beban' THEN dj.debet - dj.kredit ELSE 0 END), 0) AS beban
      FROM jurnal_umum ju
      JOIN detail_jurnal dj ON dj.jurnal_id = ju.id
      JOIN bagan_akun ba ON ba.id = dj.akun_id
      WHERE ju.tanggal_jurnal >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY bulan_key, bulan
      ORDER BY bulan_key ASC
    `);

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
      cashflow: cashflow.map((c) => ({
        bulan: c.bulan,
        pemasukan: Number(c.pemasukan || 0),
        beban: Number(c.beban || 0),
      })),
    });
  } catch (err) {
    console.error('[DASHBOARD] summary error:', err);
    return res.status(500).json({ message: 'Gagal memuat ringkasan dashboard dari MySQL.' });
  }
}
