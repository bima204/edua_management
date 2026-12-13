import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

const VALID_STAGES = ['baru', 'dihubungi', 'jadwal_trial', 'selesai_trial', 'bergabung', 'batal'];

export async function listProspek(req, res) {
  try {
    const tahap = String(req.query.tahap || '').trim();
    const q = String(req.query.q || '').trim();
    const params = [];
    const clauses = [];

    if (req.activeBranchId) {
      clauses.push('p.cabang_id = ?');
      params.push(req.activeBranchId);
    }
    if (tahap && tahap !== 'semua') {
      if (tahap === 'terbuka') {
        clauses.push("p.tahap NOT IN ('bergabung','batal')");
      } else {
        clauses.push('p.tahap = ?');
        params.push(tahap);
      }
    }
    if (q) {
      clauses.push('(p.nama_lengkap LIKE ? OR p.telepon LIKE ? OR p.minat_mapel LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT p.*, s.nama AS nama_sumber
       FROM prospek p
       LEFT JOIN sumber_prospek s ON s.id = p.sumber_id
       ${where}
       ORDER BY p.id DESC`,
      params
    );
    const [sources] = await pool.query('SELECT id, nama FROM sumber_prospek WHERE status_aktif = 1 ORDER BY id');

    const statsWhere = req.activeBranchId ? `WHERE cabang_id = ${Number(req.activeBranchId)}` : '';
    const [[stats]] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN tahap NOT IN ('bergabung','batal') THEN 1 ELSE 0 END) AS terbuka,
        SUM(CASE WHEN tahap = 'bergabung' THEN 1 ELSE 0 END) AS bergabung,
        SUM(CASE WHEN tahap = 'jadwal_trial' THEN 1 ELSE 0 END) AS jadwal_trial
      FROM prospek ${statsWhere}
    `);

    return res.json({
      prospek: rows,
      sumber: sources,
      stats: {
        total: Number(stats?.total ?? 0),
        terbuka: Number(stats?.terbuka ?? 0),
        bergabung: Number(stats?.bergabung ?? 0),
        jadwalTrial: Number(stats?.jadwal_trial ?? 0),
      },
    });
  } catch (err) {
    console.error('[CRM] listProspek:', err);
    return res.status(500).json({ message: 'Gagal memuat data prospek.' });
  }
}

export async function createProspek(req, res) {
  const { nama_lengkap, telepon, email, minat_mapel, sumber_id, catatan } = req.body || {};
  if (!nama_lengkap || !telepon) {
    return res.status(400).json({ message: 'Nama lengkap dan nomor WhatsApp/telepon wajib diisi.' });
  }

  try {
    const cabangId = await getCabangId(req);
    const [result] = await pool.query(
      `INSERT INTO prospek (cabang_id, sumber_id, penanggung_jawab_id, nama_lengkap, telepon, email, minat_mapel, tahap, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'baru', ?)`,
      [cabangId, sumber_id || null, req.user?.sub || null, nama_lengkap.trim(), telepon.trim(), email || null, minat_mapel || null, catatan || null]
    );

    await recordAuditLog({
      req,
      modul: 'crm_prospek',
      aksi: 'TAMBAH',
      tipeEntitas: 'prospek',
      idEntitas: result.insertId,
      keterangan: `Prospek baru: ${nama_lengkap.trim()} (${telepon.trim()})`,
      dataBaru: { nama_lengkap, telepon, minat_mapel },
    });

    return res.status(201).json({ id: result.insertId, message: 'Prospek berhasil ditambahkan.' });
  } catch (err) {
    console.error('[CRM] createProspek:', err);
    return res.status(500).json({ message: 'Gagal menambahkan prospek.' });
  }
}

export async function updateTahapProspek(req, res) {
  const id = Number(req.params.id);
  const { tahap } = req.body || {};
  if (!VALID_STAGES.includes(tahap)) {
    return res.status(400).json({ message: 'Tahap pipeline tidak valid.' });
  }

  try {
    const [[row]] = await pool.query('SELECT * FROM prospek WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Prospek tidak ditemukan.' });

    await pool.query('UPDATE prospek SET tahap = ? WHERE id = ?', [tahap, id]);
    await recordAuditLog({
      req,
      modul: 'crm_prospek',
      aksi: 'UBAH_TAHAP',
      tipeEntitas: 'prospek',
      idEntitas: id,
      keterangan: `Prospek ${row.nama_lengkap}: ${row.tahap} → ${tahap}`,
      dataLama: { tahap: row.tahap },
      dataBaru: { tahap },
    });

    return res.json({ message: 'Tahap prospek diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui tahap prospek.' });
  }
}

/**
 * 1-Klik Konversi Prospek → Siswa (ACID Transaction InnoDB)
 */
export async function convertProspekToSiswa(req, res) {
  const id = Number(req.params.id);
  const conn = await pool.getConnection();
  try {
    const [[lead]] = await conn.query('SELECT * FROM prospek WHERE id = ? LIMIT 1', [id]);
    if (!lead) return res.status(404).json({ message: 'Prospek tidak ditemukan.' });
    if (lead.siswa_id) {
      return res.status(409).json({ message: 'Prospek ini sudah pernah dikonversi menjadi siswa.' });
    }

    await conn.beginTransaction();
    const nis = `EDU-${Date.now().toString().slice(-6)}`;
    const kodeWali = String(Math.floor(100000 + Math.random() * 900000));

    const [ins] = await conn.query(
      `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, email, kode_akses_wali, status)
       VALUES (?, ?, ?, ?, ?, ?, 'aktif')`,
      [lead.cabang_id, nis, lead.nama_lengkap, lead.telepon, lead.email || null, kodeWali]
    );

    await conn.query("UPDATE prospek SET tahap = 'bergabung', siswa_id = ? WHERE id = ?", [ins.insertId, id]);
    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'crm_prospek',
      aksi: 'KONVERSI_SISWA',
      tipeEntitas: 'prospek',
      idEntitas: id,
      keterangan: `Konversi prospek ${lead.nama_lengkap} → siswa baru (NIS: ${nis})`,
      dataBaru: { siswa_id: ins.insertId, nis },
    });

    return res.json({ siswaId: ins.insertId, nis, message: `${lead.nama_lengkap} resmi bergabung sebagai siswa (NIS: ${nis})!` });
  } catch (err) {
    await conn.rollback();
    console.error('[CRM] convertProspekToSiswa:', err);
    return res.status(500).json({ message: 'Gagal mengonversi prospek menjadi siswa.' });
  } finally {
    conn.release();
  }
}

export async function createPublicIntake(req, res) {
  const { nama_lengkap, telepon, email, minat_mapel, catatan } = req.body || {};
  if (!nama_lengkap || !telepon) {
    return res.status(400).json({ message: 'Nama lengkap dan nomor WhatsApp wajib diisi.' });
  }

  try {
    const cabangId = await getCabangId(req);
    const [[src]] = await pool.query(
      "SELECT id FROM sumber_prospek WHERE nama LIKE 'Website%' ORDER BY id ASC LIMIT 1"
    );
    const [result] = await pool.query(
      `INSERT INTO prospek (cabang_id, sumber_id, nama_lengkap, telepon, email, minat_mapel, tahap, catatan)
       VALUES (?, ?, ?, ?, ?, ?, 'baru', ?)`,
      [cabangId, src?.id ?? null, nama_lengkap.trim(), telepon.trim(), email || null, minat_mapel || null, catatan || null]
    );

    await recordAuditLog({
      req,
      modul: 'intake_publik',
      aksi: 'DAFTAR_PUBLIK',
      tipeEntitas: 'prospek',
      idEntitas: result.insertId,
      keterangan: `Pendaftaran publik masuk: ${nama_lengkap.trim()} (${telepon.trim()})`,
    });

    return res.status(201).json({ id: result.insertId, message: 'Pendaftaran berhasil dikirim! Tim EduA akan segera menghubungi via WhatsApp.' });
  } catch (err) {
    console.error('[INTAKE] createPublicIntake:', err);
    return res.status(500).json({ message: 'Gagal mengirim formulir pendaftaran.' });
  }
}

export async function deleteProspek(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM prospek WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Prospek tidak ditemukan.' });

    await pool.query('DELETE FROM prospek WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'crm_prospek',
      aksi: 'HAPUS',
      tipeEntitas: 'prospek',
      idEntitas: id,
      keterangan: `Menghapus prospek ${row.nama_lengkap}`,
      dataLama: row,
    });
    return res.json({ message: 'Prospek berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus prospek.' });
  }
}
