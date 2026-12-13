import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

export async function listPresensiStaf(req, res) {
  try {
    const bulan = String(req.query.bulan || new Date().toISOString().slice(0, 7)); // YYYY-MM
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const params = [bulan];
    const bClause = bId ? ' AND r.cabang_id = ?' : '';
    if (bId) params.push(bId);

    const [logs] = await pool.query(
      `SELECT r.*, c.nama AS nama_cabang, u.nama_lengkap AS nama_pencatat
       FROM rekap_presensi_staf r
       JOIN cabang c ON c.id = r.cabang_id
       LEFT JOIN pengguna u ON u.id = r.dicatat_oleh
       WHERE DATE_FORMAT(r.tanggal, '%Y-%m') = ?${bClause}
       ORDER BY r.tanggal DESC, r.id DESC`,
      params
    );

    const [rekap] = await pool.query(
      `SELECT r.nama_pegawai, r.jabatan,
              SUM(CASE WHEN r.status = 'hadir' THEN 1 ELSE 0 END) AS hadir,
              SUM(CASE WHEN r.status = 'izin' THEN 1 ELSE 0 END) AS izin,
              SUM(CASE WHEN r.status = 'sakit' THEN 1 ELSE 0 END) AS sakit,
              SUM(CASE WHEN r.status = 'alpha' THEN 1 ELSE 0 END) AS alpha,
              COUNT(*) AS total
       FROM rekap_presensi_staf r
       WHERE DATE_FORMAT(r.tanggal, '%Y-%m') = ?${bClause}
       GROUP BY r.nama_pegawai, r.jabatan
       ORDER BY r.nama_pegawai ASC`,
      params
    );

    // Daftar saran nama dari tutor aktif di cabang yang sama
    const tAnd = bId ? ` AND cabang_id = ${bId}` : '';
    const [tutors] = await pool.query(
      `SELECT id, nama_lengkap FROM tutor WHERE status_aktif = 1${tAnd} ORDER BY nama_lengkap`
    );

    const summary = logs.reduce(
      (acc, l) => {
        acc[l.status] = (acc[l.status] || 0) + 1;
        return acc;
      },
      { hadir: 0, izin: 0, sakit: 0, alpha: 0 }
    );

    return res.json({
      bulan,
      logs,
      rekap: rekap.map((r) => ({
        ...r,
        hadir: Number(r.hadir || 0),
        izin: Number(r.izin || 0),
        sakit: Number(r.sakit || 0),
        alpha: Number(r.alpha || 0),
        total: Number(r.total || 0),
      })),
      summary,
      refs: { tutors },
    });
  } catch (err) {
    console.error('[PRESENSI] list:', err);
    return res.status(500).json({ message: 'Gagal memuat data presensi staf.' });
  }
}

export async function createPresensiStaf(req, res) {
  const { nama_pegawai, jabatan, tanggal, status, jam_masuk, jam_pulang, catatan } = req.body || {};
  if (!nama_pegawai || !nama_pegawai.trim() || !tanggal) {
    return res.status(400).json({ message: 'Nama staf/tutor dan tanggal wajib diisi.' });
  }

  const validJabatan = ['tutor', 'staf', 'admin'].includes(jabatan) ? jabatan : 'tutor';
  const validStatus = ['hadir', 'izin', 'sakit', 'alpha'].includes(status) ? status : 'hadir';

  try {
    const cabangId = await getCabangId(req);
    const [result] = await pool.query(
      `INSERT INTO rekap_presensi_staf
         (cabang_id, nama_pegawai, jabatan, tanggal, status, jam_masuk, jam_pulang, catatan, dicatat_oleh)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cabangId,
        nama_pegawai.trim(),
        validJabatan,
        tanggal,
        validStatus,
        jam_masuk || null,
        jam_pulang || null,
        catatan || null,
        req.user?.sub || null,
      ]
    );

    await recordAuditLog({
      req,
      modul: 'presensi_staf',
      aksi: 'TAMBAH',
      tipeEntitas: 'rekap_presensi_staf',
      idEntitas: result.insertId,
      keterangan: `Catat presensi ${nama_pegawai.trim()} (${tanggal}): ${validStatus.toUpperCase()}`,
    });

    return res.status(201).json({ id: result.insertId, message: 'Presensi berhasil dicatat.' });
  } catch (err) {
    console.error('[PRESENSI] create:', err);
    return res.status(500).json({ message: 'Gagal mencatat presensi.' });
  }
}

export async function deletePresensiStaf(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM rekap_presensi_staf WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Data presensi tidak ditemukan.' });

    await pool.query('DELETE FROM rekap_presensi_staf WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'presensi_staf',
      aksi: 'HAPUS',
      tipeEntitas: 'rekap_presensi_staf',
      idEntitas: id,
      keterangan: `Hapus presensi ${row.nama_pegawai} (${row.tanggal})`,
    });
    return res.json({ message: 'Catatan presensi dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus presensi.' });
  }
}
