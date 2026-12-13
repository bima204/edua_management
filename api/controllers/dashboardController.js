import { pool } from '../database.js';

export async function getDashboardSummary(req, res) {
  try {
    const bId = req.activeBranchId; // null = semua cabang (Owner), number = filter cabang
    const bWhere = (alias = '') => (bId ? ` AND ${alias ? alias + '.' : ''}cabang_id = ${Number(bId)}` : '');
    const bWhereOnly = (alias = '') => (bId ? ` WHERE ${alias ? alias + '.' : ''}cabang_id = ${Number(bId)}` : '');

    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM siswa WHERE status = 'aktif'${bWhere()}) AS siswa_aktif,
        (SELECT COUNT(*) FROM tutor WHERE status_aktif = 1${bWhere()}) AS tutor_aktif,
        (SELECT COUNT(*) FROM prospek WHERE tahap NOT IN ('bergabung','batal')${bWhere()}) AS prospek_terbuka,
        (SELECT COUNT(*) FROM sesi_kelas WHERE DATE(waktu_mulai) = CURDATE()${bWhere()}) AS sesi_hari_ini,
        (SELECT COUNT(*) FROM pengajuan_pengganti pp JOIN sesi_kelas sk ON sk.id = pp.sesi_id WHERE pp.status = 'menunggu'${bWhere('sk')}) AS pengajuan_pengganti,
        (SELECT COUNT(*) FROM mata_pelajaran WHERE status_aktif = 1${bWhere()}) AS mapel_aktif,
        (SELECT COUNT(*) FROM program_belajar WHERE status_aktif = 1${bWhere()}) AS program_aktif,
        (SELECT COUNT(*) FROM bagan_akun WHERE is_header = 0 AND status_aktif = 1${bWhere()}) AS akun_aktif,
        (SELECT COALESCE(SUM(total_tagihan - total_dibayar), 0) FROM tagihan WHERE status IN ('belum_lunas','sebagian')${bWhere()}) AS total_tunggakan
    `);

    const [programs] = await pool.query(
      `SELECT id, nama AS name, honor_default_tutor AS default_tutor_fee, status_aktif AS is_active FROM program_belajar${bWhereOnly()} ORDER BY id ASC`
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
      WHERE ju.tanggal_jurnal >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)${bWhere('ju')}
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

/**
 * Dashboard Eksekutif khusus Owner — perbandingan live seluruh cabang & pusat.
 * Mendukung query ?periode=all|month|quarter|year
 */
export async function getOwnerOverview(req, res) {
  try {
    const periode = String(req.query.periode || 'all');
    const now = new Date();
    let dateClause = '';
    const dateParams = [];

    if (periode === 'month') {
      const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      dateClause = ' AND ju.tanggal_jurnal >= ?';
      dateParams.push(start);
    } else if (periode === 'quarter') {
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3 + 1;
      const start = `${now.getFullYear()}-${String(qStartMonth).padStart(2, '0')}-01`;
      dateClause = ' AND ju.tanggal_jurnal >= ?';
      dateParams.push(start);
    } else if (periode === 'year') {
      const start = `${now.getFullYear()}-01-01`;
      dateClause = ' AND ju.tanggal_jurnal >= ?';
      dateParams.push(start);
    }

    const [branches] = await pool.query(
      `SELECT
        c.id, c.kode, c.nama, c.alamat, c.telepon,
        (SELECT COUNT(*) FROM siswa s WHERE s.cabang_id = c.id AND s.status = 'aktif') AS siswa_aktif,
        (SELECT COUNT(*) FROM tutor t WHERE t.cabang_id = c.id AND t.status_aktif = 1) AS tutor_aktif,
        (SELECT COUNT(*) FROM prospek p WHERE p.cabang_id = c.id AND p.tahap NOT IN ('bergabung','batal')) AS prospek_terbuka,
        (SELECT COUNT(*) FROM sesi_kelas sk WHERE sk.cabang_id = c.id AND DATE(sk.waktu_mulai) = CURDATE()) AS sesi_hari_ini,
        (SELECT COALESCE(SUM(tg.total_tagihan - tg.total_dibayar), 0) FROM tagihan tg WHERE tg.cabang_id = c.id AND tg.status IN ('belum_lunas','sebagian')) AS tunggakan,
        (SELECT COALESCE(SUM(dj.kredit - dj.debet), 0)
           FROM jurnal_umum ju
           JOIN detail_jurnal dj ON dj.jurnal_id = ju.id
           JOIN bagan_akun ba ON ba.id = dj.akun_id
           WHERE ju.cabang_id = c.id AND ba.tipe_akun = 'pendapatan'${dateClause}) AS pemasukan,
        (SELECT COALESCE(SUM(dj.debet - dj.kredit), 0)
           FROM jurnal_umum ju
           JOIN detail_jurnal dj ON dj.jurnal_id = ju.id
           JOIN bagan_akun ba ON ba.id = dj.akun_id
           WHERE ju.cabang_id = c.id AND ba.tipe_akun = 'beban'${dateClause}) AS beban
      FROM cabang c
      WHERE c.status_aktif = 1
      ORDER BY c.id ASC`,
      [...dateParams, ...dateParams]
    );

    const formatted = branches.map((b) => {
      const pemasukan = Number(b.pemasukan || 0);
      const beban = Number(b.beban || 0);
      return {
        id: b.id,
        kode: b.kode,
        nama: b.nama,
        alamat: b.alamat,
        telepon: b.telepon,
        siswaAktif: Number(b.siswa_aktif || 0),
        tutorAktif: Number(b.tutor_aktif || 0),
        prospekTerbuka: Number(b.prospek_terbuka || 0),
        sesiHariIni: Number(b.sesi_hari_ini || 0),
        tunggakan: Number(b.tunggakan || 0),
        pemasukan,
        beban,
        labaBersih: pemasukan - beban,
      };
    });

    const totals = formatted.reduce(
      (acc, b) => ({
        totalCabang: acc.totalCabang + 1,
        siswaAktif: acc.siswaAktif + b.siswaAktif,
        tutorAktif: acc.tutorAktif + b.tutorAktif,
        prospekTerbuka: acc.prospekTerbuka + b.prospekTerbuka,
        sesiHariIni: acc.sesiHariIni + b.sesiHariIni,
        tunggakan: acc.tunggakan + b.tunggakan,
        pemasukan: acc.pemasukan + b.pemasukan,
        beban: acc.beban + b.beban,
        labaBersih: acc.labaBersih + b.labaBersih,
      }),
      { totalCabang: 0, siswaAktif: 0, tutorAktif: 0, prospekTerbuka: 0, sesiHariIni: 0, tunggakan: 0, pemasukan: 0, beban: 0, labaBersih: 0 }
    );

    return res.json({ periode, totals, branches: formatted });
  } catch (err) {
    console.error('[OWNER_DASHBOARD] error:', err);
    return res.status(500).json({ message: 'Gagal memuat ringkasan owner.' });
  }
}
