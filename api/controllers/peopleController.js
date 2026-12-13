import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

// --- SISWA ---
export async function listSiswa(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    const status = String(req.query.status || '').trim();
    const params = [];
    const clauses = [];

    if (req.activeBranchId) {
      clauses.push('cabang_id = ?');
      params.push(req.activeBranchId);
    }
    if (q) {
      clauses.push('(nama_lengkap LIKE ? OR nis LIKE ? OR telepon LIKE ? OR asal_sekolah LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (status) {
      clauses.push('status = ?');
      params.push(status);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT id, nis, nama_lengkap, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas,
              kode_akses_wali, status, dibuat_pada
       FROM siswa ${where} ORDER BY id DESC`,
      params
    );
    return res.json({ siswa: rows });
  } catch (err) {
    console.error('[SISWA] list:', err);
    return res.status(500).json({ message: 'Gagal memuat data siswa.' });
  }
}

export async function createSiswa(req, res) {
  const { nama_lengkap, nis, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas, status } = req.body || {};
  if (!nama_lengkap || !nama_lengkap.trim()) {
    return res.status(400).json({ message: 'Nama lengkap siswa wajib diisi.' });
  }

  try {
    const cabangId = await getCabangId(req);
    const finalNis = (nis && nis.trim()) || `EDU-${Date.now().toString().slice(-6)}`;
    const kodeWali = String(Math.floor(100000 + Math.random() * 900000));

    const [result] = await pool.query(
      `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas, kode_akses_wali, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cabangId,
        finalNis,
        nama_lengkap.trim(),
        telepon || null,
        telepon_wali || null,
        email || null,
        asal_sekolah || null,
        jenjang_kelas || null,
        kodeWali,
        status || 'aktif',
      ]
    );

    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'TAMBAH',
      tipeEntitas: 'siswa',
      idEntitas: result.insertId,
      keterangan: `Menambah siswa ${nama_lengkap.trim()} (NIS: ${finalNis})`,
      dataBaru: { nis: finalNis, nama_lengkap: nama_lengkap.trim(), status: status || 'aktif' },
    });

    return res.status(201).json({ id: result.insertId, nis: finalNis, message: 'Siswa berhasil ditambahkan.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'NIS sudah terdaftar. Gunakan NIS lain.' });
    }
    console.error('[SISWA] create:', err);
    return res.status(500).json({ message: 'Gagal menambahkan siswa.' });
  }
}

export async function updateSiswaStatus(req, res) {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  const allowed = ['aktif', 'cuti', 'alumni', 'nonaktif'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Status siswa tidak valid.' });
  }

  try {
    const [[row]] = await pool.query('SELECT id, nama_lengkap, status FROM siswa WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Siswa tidak ditemukan.' });

    await pool.query('UPDATE siswa SET status = ? WHERE id = ?', [status, id]);
    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'siswa',
      idEntitas: id,
      keterangan: `Status siswa ${row.nama_lengkap}: ${row.status} → ${status}`,
      dataLama: { status: row.status },
      dataBaru: { status },
    });
    return res.json({ message: 'Status siswa diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui status siswa.' });
  }
}

export async function deleteSiswa(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM siswa WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Siswa tidak ditemukan.' });

    await pool.query('DELETE FROM siswa WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'siswa',
      aksi: 'HAPUS',
      tipeEntitas: 'siswa',
      idEntitas: id,
      keterangan: `Menghapus siswa ${row.nama_lengkap} (NIS: ${row.nis})`,
      dataLama: row,
    });
    return res.json({ message: 'Siswa berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Siswa masih terkait jadwal/tagihan sehingga tidak dapat dihapus.' });
  }
}

// --- TUTOR ---
export async function listTutor(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    const params = [];
    const clauses = [];
    if (req.activeBranchId) {
      clauses.push('cabang_id = ?');
      params.push(req.activeBranchId);
    }
    if (q) {
      clauses.push('(nama_lengkap LIKE ? OR nip LIKE ? OR telepon LIKE ? OR email LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, status_aktif, dibuat_pada
       FROM tutor ${where} ORDER BY id DESC`,
      params
    );
    return res.json({ tutor: rows });
  } catch (err) {
    console.error('[TUTOR] list:', err);
    return res.status(500).json({ message: 'Gagal memuat data tutor.' });
  }
}

export async function createTutor(req, res) {
  const { nama_lengkap, nip, telepon, email, status_kepegawaian, tarif_per_sesi } = req.body || {};
  if (!nama_lengkap || !nama_lengkap.trim()) {
    return res.status(400).json({ message: 'Nama lengkap tutor wajib diisi.' });
  }

  const tarif = Number(tarif_per_sesi || 0);
  if (Number.isNaN(tarif) || tarif < 0) {
    return res.status(400).json({ message: 'Tarif per sesi tidak boleh negatif.' });
  }

  try {
    const cabangId = await getCabangId(req);
    const finalNip = (nip && nip.trim()) || `TTR-${Date.now().toString().slice(-5)}`;
    const statusPegawai = ['tetap', 'kontrak', 'tidak_tetap'].includes(status_kepegawaian)
      ? status_kepegawaian
      : 'tidak_tetap';

    const [result] = await pool.query(
      `INSERT INTO tutor (cabang_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [cabangId, finalNip, nama_lengkap.trim(), telepon || null, email || null, statusPegawai, tarif]
    );

    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'TAMBAH',
      tipeEntitas: 'tutor',
      idEntitas: result.insertId,
      keterangan: `Menambah tutor ${nama_lengkap.trim()} (${statusPegawai}, Rp ${tarif.toLocaleString('id-ID')}/sesi)`,
      dataBaru: { nip: finalNip, nama_lengkap: nama_lengkap.trim(), status_kepegawaian: statusPegawai, tarif_per_sesi: tarif },
    });

    return res.status(201).json({ id: result.insertId, nip: finalNip, message: 'Tutor berhasil ditambahkan.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'NIP sudah terdaftar.' });
    }
    console.error('[TUTOR] create:', err);
    return res.status(500).json({ message: 'Gagal menambahkan tutor.' });
  }
}

export async function toggleTutorActive(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT id, nama_lengkap, status_aktif FROM tutor WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Tutor tidak ditemukan.' });

    const next = row.status_aktif ? 0 : 1;
    await pool.query('UPDATE tutor SET status_aktif = ? WHERE id = ?', [next, id]);
    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'tutor',
      idEntitas: id,
      keterangan: `Status tutor ${row.nama_lengkap}: ${next ? 'Aktif' : 'Nonaktif'}`,
    });
    return res.json({ status_aktif: next, message: 'Status tutor diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui status tutor.' });
  }
}

export async function deleteTutor(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM tutor WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Tutor tidak ditemukan.' });

    await pool.query('DELETE FROM tutor WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'tutor',
      aksi: 'HAPUS',
      tipeEntitas: 'tutor',
      idEntitas: id,
      keterangan: `Menghapus tutor ${row.nama_lengkap} (NIP: ${row.nip})`,
      dataLama: row,
    });
    return res.json({ message: 'Tutor berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Tutor masih terkait jadwal mengajar sehingga tidak dapat dihapus.' });
  }
}
