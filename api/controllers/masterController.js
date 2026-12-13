import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getDefaultCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

export async function getMasterOverview(req, res) {
  try {
    const bWhere = req.activeBranchId ? `WHERE cabang_id = ${Number(req.activeBranchId)}` : '';
    const [cabang] = await pool.query('SELECT * FROM cabang ORDER BY id');
    const [tahunAjaran] = await pool.query(`SELECT * FROM tahun_ajaran ${bWhere} ORDER BY tanggal_mulai DESC`);
    const [mataPelajaran] = await pool.query(`SELECT * FROM mata_pelajaran ${bWhere} ORDER BY kode`);
    const [programBelajar] = await pool.query(`SELECT * FROM program_belajar ${bWhere} ORDER BY id`);
    const [baganAkun] = await pool.query(`SELECT * FROM bagan_akun ${bWhere} ORDER BY kode_akun`);
    const [areaPresensi] = await pool.query(`SELECT * FROM area_presensi ${bWhere} ORDER BY id`);

    return res.json({ cabang, tahunAjaran, mataPelajaran, programBelajar, baganAkun, areaPresensi });
  } catch (err) {
    console.error('[MASTER] overview error:', err);
    return res.status(500).json({ message: 'Gagal memuat data master.' });
  }
}

// --- TAHUN AJARAN ---
export async function createTahunAjaran(req, res) {
  const { label, tanggal_mulai, tanggal_selesai, status_aktif } = req.body || {};
  if (!label || !tanggal_mulai || !tanggal_selesai) {
    return res.status(400).json({ message: 'Label, tanggal mulai, dan tanggal selesai wajib diisi.' });
  }

  try {
    const cabangId = await getDefaultCabangId(req);
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      if (status_aktif) {
        await conn.query('UPDATE tahun_ajaran SET status_aktif = 0 WHERE cabang_id = ?', [cabangId]);
      }
      const [result] = await conn.query(
        `INSERT INTO tahun_ajaran (cabang_id, label, tanggal_mulai, tanggal_selesai, status_aktif)
         VALUES (?, ?, ?, ?, ?)`,
        [cabangId, label.trim(), tanggal_mulai, tanggal_selesai, status_aktif ? 1 : 0]
      );
      await conn.commit();

      await recordAuditLog({
        req,
        modul: 'master_akademik',
        aksi: 'TAMBAH',
        tipeEntitas: 'tahun_ajaran',
        idEntitas: result.insertId,
        keterangan: `Menambah tahun ajaran ${label}`,
        dataBaru: { label, tanggal_mulai, tanggal_selesai, status_aktif: !!status_aktif },
      });

      return res.status(201).json({ id: result.insertId, message: 'Tahun ajaran berhasil ditambahkan.' });
    } catch (err) {
      await conn.rollback();
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: `Tahun ajaran "${label}" sudah ada di cabang ini.` });
      }
      throw err;
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error('[MASTER] createTahunAjaran:', err);
    return res.status(500).json({ message: 'Gagal menambahkan tahun ajaran.' });
  }
}

export async function activateTahunAjaran(req, res) {
  const id = Number(req.params.id);
  const conn = await pool.getConnection();
  try {
    const [[row]] = await conn.query('SELECT * FROM tahun_ajaran WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Tahun ajaran tidak ditemukan.' });

    await conn.beginTransaction();
    await conn.query('UPDATE tahun_ajaran SET status_aktif = 0 WHERE cabang_id = ?', [row.cabang_id]);
    await conn.query('UPDATE tahun_ajaran SET status_aktif = 1 WHERE id = ?', [id]);
    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'master_akademik',
      aksi: 'AKTIFKAN',
      tipeEntitas: 'tahun_ajaran',
      idEntitas: id,
      keterangan: `Mengaktifkan tahun ajaran ${row.label}`,
    });

    return res.json({ message: `Tahun ajaran ${row.label} sekarang aktif.` });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ message: 'Gagal mengaktifkan tahun ajaran.' });
  } finally {
    conn.release();
  }
}

export async function deleteTahunAjaran(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM tahun_ajaran WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Tahun ajaran tidak ditemukan.' });

    await pool.query('DELETE FROM tahun_ajaran WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'master_akademik',
      aksi: 'HAPUS',
      tipeEntitas: 'tahun_ajaran',
      idEntitas: id,
      keterangan: `Menghapus tahun ajaran ${row.label}`,
      dataLama: row,
    });
    return res.json({ message: 'Tahun ajaran berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus tahun ajaran.' });
  }
}

// --- MATA PELAJARAN ---
export async function createMataPelajaran(req, res) {
  const { kode, nama } = req.body || {};
  if (!kode || !nama) {
    return res.status(400).json({ message: 'Kode dan nama mata pelajaran wajib diisi.' });
  }

  try {
    const cabangId = await getDefaultCabangId(req);
    const [result] = await pool.query(
      'INSERT INTO mata_pelajaran (cabang_id, kode, nama, status_aktif) VALUES (?, ?, ?, 1)',
      [cabangId, kode.trim().toUpperCase(), nama.trim()]
    );
    await recordAuditLog({
      req,
      modul: 'master_akademik',
      aksi: 'TAMBAH',
      tipeEntitas: 'mata_pelajaran',
      idEntitas: result.insertId,
      keterangan: `Menambah mata pelajaran ${kode.toUpperCase()} - ${nama}`,
      dataBaru: { kode: kode.toUpperCase(), nama },
    });
    return res.status(201).json({ id: result.insertId, message: 'Mata pelajaran berhasil ditambahkan.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: `Kode mapel "${kode}" sudah terdaftar.` });
    }
    return res.status(500).json({ message: 'Gagal menambahkan mata pelajaran.' });
  }
}

export async function deleteMataPelajaran(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM mata_pelajaran WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Mata pelajaran tidak ditemukan.' });

    await pool.query('DELETE FROM mata_pelajaran WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'master_akademik',
      aksi: 'HAPUS',
      tipeEntitas: 'mata_pelajaran',
      idEntitas: id,
      keterangan: `Menghapus mata pelajaran ${row.kode} - ${row.nama}`,
      dataLama: row,
    });
    return res.json({ message: 'Mata pelajaran berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Mata pelajaran sedang digunakan pada jadwal/paket.' });
  }
}

// --- PROGRAM BELAJAR ---
export async function createProgramBelajar(req, res) {
  const { nama, honor_default_tutor, deskripsi } = req.body || {};
  if (!nama) {
    return res.status(400).json({ message: 'Nama program belajar wajib diisi.' });
  }
  const honor = Number(honor_default_tutor || 0);
  if (Number.isNaN(honor) || honor < 0) {
    return res.status(400).json({ message: 'Honor default tutor tidak boleh negatif.' });
  }

  try {
    const cabangId = await getDefaultCabangId(req);
    const [result] = await pool.query(
      `INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif)
       VALUES (?, ?, ?, ?, 1)`,
      [cabangId, nama.trim(), honor, deskripsi || null]
    );
    await recordAuditLog({
      req,
      modul: 'master_akademik',
      aksi: 'TAMBAH',
      tipeEntitas: 'program_belajar',
      idEntitas: result.insertId,
      keterangan: `Menambah program ${nama} (honor Rp ${honor.toLocaleString('id-ID')})`,
      dataBaru: { nama, honor_default_tutor: honor, deskripsi },
    });
    return res.status(201).json({ id: result.insertId, message: 'Program belajar berhasil ditambahkan.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menambahkan program belajar.' });
  }
}

export async function deleteProgramBelajar(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM program_belajar WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Program belajar tidak ditemukan.' });

    await pool.query('DELETE FROM program_belajar WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'master_akademik',
      aksi: 'HAPUS',
      tipeEntitas: 'program_belajar',
      idEntitas: id,
      keterangan: `Menghapus program belajar ${row.nama}`,
      dataLama: row,
    });
    return res.json({ message: 'Program belajar berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Program belajar sedang digunakan oleh paket belajar.' });
  }
}

// --- AUDIT LOGS ---
export async function getAuditLogs(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit || 100), 200);
    const [rows] = await pool.query(
      `SELECT l.id, l.modul, l.aksi, l.tipe_entitas, l.id_entitas, l.keterangan,
              l.alamat_ip, l.sistem_operasi, l.browser, l.dibuat_pada,
              p.nama_lengkap AS nama_pengguna, p.email AS email_pengguna
       FROM log_audit l
       LEFT JOIN pengguna p ON p.id = l.pengguna_id
       ORDER BY l.dibuat_pada DESC, l.id DESC
       LIMIT ?`,
      [limit]
    );
    return res.json({ logs: rows });
  } catch (err) {
    console.error('[AUDIT] getAuditLogs:', err);
    return res.status(500).json({ message: 'Gagal memuat log audit.' });
  }
}
