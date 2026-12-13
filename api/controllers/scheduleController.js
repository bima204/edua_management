import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

const VALID_SESSION_STATUS = ['terjadwal', 'berlangsung', 'selesai', 'tidak_hadir', 'izin', 'dibatalkan'];

export async function listSesi(req, res) {
  try {
    const tanggal = String(req.query.tanggal || '').trim();
    const status = String(req.query.status || '').trim();
    const params = [];
    const clauses = [];

    if (req.activeBranchId) {
      clauses.push('sk.cabang_id = ?');
      params.push(req.activeBranchId);
    }
    if (tanggal) {
      clauses.push('DATE(sk.waktu_mulai) = ?');
      params.push(tanggal);
    }
    if (status) {
      clauses.push('sk.status = ?');
      params.push(status);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [sesi] = await pool.query(
      `SELECT sk.*,
              s.nama_lengkap AS nama_siswa,
              m.nama AS nama_mapel, m.kode AS kode_mapel,
              tu.nama_lengkap AS nama_tutor_utama,
              ta.nama_lengkap AS nama_tutor_aktual,
              (SELECT pp.status FROM pengajuan_pengganti pp WHERE pp.sesi_id = sk.id ORDER BY pp.id DESC LIMIT 1) AS status_pengganti
       FROM sesi_kelas sk
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       JOIN tutor tu ON tu.id = sk.tutor_utama_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       ${where}
       ORDER BY sk.waktu_mulai DESC
       LIMIT 200`,
      params
    );

    const bAnd = req.activeBranchId ? ` AND cabang_id = ${Number(req.activeBranchId)}` : '';
    const [siswa] = await pool.query(`SELECT id, nis, nama_lengkap FROM siswa WHERE status = 'aktif'${bAnd} ORDER BY nama_lengkap`);
    const [tutor] = await pool.query(`SELECT id, nip, nama_lengkap, tarif_per_sesi FROM tutor WHERE status_aktif = 1${bAnd} ORDER BY nama_lengkap`);
    const [mapel] = await pool.query(`SELECT id, kode, nama FROM mata_pelajaran WHERE status_aktif = 1${bAnd} ORDER BY nama`);

    return res.json({ sesi, refs: { siswa, tutor, mapel } });
  } catch (err) {
    console.error('[SCHEDULE] listSesi:', err);
    return res.status(500).json({ message: 'Gagal memuat jadwal sesi.' });
  }
}

export async function createSesi(req, res) {
  const { siswa_id, mapel_id, tutor_utama_id, nama_lokasi, waktu_mulai, waktu_selesai, nominal_honor, catatan } = req.body || {};
  if (!mapel_id || !tutor_utama_id || !waktu_mulai || !waktu_selesai) {
    return res.status(400).json({ message: 'Mapel, tutor, waktu mulai, dan waktu selesai wajib diisi.' });
  }
  if (new Date(waktu_selesai) <= new Date(waktu_mulai)) {
    return res.status(400).json({ message: 'Waktu selesai harus lebih besar dari waktu mulai.' });
  }

  try {
    // Anti-bentrok jadwal tutor!
    const [conflict] = await pool.query(
      `SELECT id FROM sesi_kelas
       WHERE tutor_aktual_id = ?
         AND status NOT IN ('dibatalkan','izin')
         AND waktu_mulai < ? AND waktu_selesai > ?
       LIMIT 1`,
      [tutor_utama_id, waktu_selesai, waktu_mulai]
    );
    if (conflict.length > 0) {
      return res.status(409).json({ message: 'Bentrok jadwal! Tutor tersebut sudah memiliki sesi pada rentang waktu ini.' });
    }

    const cabangId = await getCabangId(req);
    let honor = Number(nominal_honor);
    if (Number.isNaN(honor) || honor <= 0) {
      const [[t]] = await pool.query('SELECT tarif_per_sesi FROM tutor WHERE id = ? LIMIT 1', [tutor_utama_id]);
      honor = Number(t?.tarif_per_sesi ?? 0);
    }

    const [result] = await pool.query(
      `INSERT INTO sesi_kelas
         (cabang_id, siswa_id, mapel_id, tutor_utama_id, tutor_aktual_id, nama_lokasi, waktu_mulai, waktu_selesai, nominal_honor, status, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'terjadwal', ?)`,
      [cabangId, siswa_id || null, mapel_id, tutor_utama_id, tutor_utama_id, nama_lokasi || 'Ruang Utama', waktu_mulai, waktu_selesai, honor, catatan || null]
    );

    await recordAuditLog({
      req,
      modul: 'jadwal',
      aksi: 'TAMBAH',
      tipeEntitas: 'sesi_kelas',
      idEntitas: result.insertId,
      keterangan: `Menjadwalkan sesi baru (${waktu_mulai}) honor Rp ${honor.toLocaleString('id-ID')}`,
      dataBaru: { siswa_id, mapel_id, tutor_utama_id, waktu_mulai, waktu_selesai, nominal_honor: honor },
    });

    return res.status(201).json({ id: result.insertId, message: 'Sesi kelas berhasil dijadwalkan!' });
  } catch (err) {
    console.error('[SCHEDULE] createSesi:', err);
    return res.status(500).json({ message: 'Gagal menjadwalkan sesi.' });
  }
}

export async function updateStatusSesi(req, res) {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!VALID_SESSION_STATUS.includes(status)) {
    return res.status(400).json({ message: 'Status sesi tidak valid.' });
  }

  try {
    const [[row]] = await pool.query('SELECT * FROM sesi_kelas WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

    await pool.query('UPDATE sesi_kelas SET status = ? WHERE id = ?', [status, id]);
    await recordAuditLog({
      req,
      modul: 'jadwal',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'sesi_kelas',
      idEntitas: id,
      keterangan: `Status sesi #${id}: ${row.status} → ${status}`,
      dataLama: { status: row.status },
      dataBaru: { status },
    });
    return res.json({ message: 'Status sesi diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal mengubah status sesi.' });
  }
}

export async function deleteSesi(req, res) {
  const id = Number(req.params.id);
  try {
    const [[row]] = await pool.query('SELECT * FROM sesi_kelas WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

    await pool.query('DELETE FROM sesi_kelas WHERE id = ?', [id]);
    await recordAuditLog({
      req,
      modul: 'jadwal',
      aksi: 'HAPUS',
      tipeEntitas: 'sesi_kelas',
      idEntitas: id,
      keterangan: `Menghapus sesi #${id}`,
      dataLama: row,
    });
    return res.json({ message: 'Sesi dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus sesi.' });
  }
}

// --- SUBSTITUTE TUTOR & AUTOMATED HONOR REALLOCATION ---
export async function listPengganti(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const skWhere = bId ? `WHERE sk.cabang_id = ${bId}` : '';
    const tAnd = bId ? ` AND t.cabang_id = ${bId}` : '';
    const bAnd = bId ? ` AND cabang_id = ${bId}` : '';

    const [requests] = await pool.query(
      `SELECT pp.*,
              sk.waktu_mulai, sk.waktu_selesai, sk.nominal_honor, sk.nama_lokasi, sk.status AS status_sesi,
              m.nama AS nama_mapel,
              s.nama_lengkap AS nama_siswa,
              ta.nama_lengkap AS nama_tutor_asal,
              tp.nama_lengkap AS nama_tutor_pengganti
       FROM pengajuan_pengganti pp
       JOIN sesi_kelas sk ON sk.id = pp.sesi_id
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       JOIN tutor ta ON ta.id = pp.tutor_asal_id
       LEFT JOIN tutor tp ON tp.id = pp.tutor_pengganti_id
       ${skWhere}
       ORDER BY pp.id DESC`
    );

    // Hitung ringkasan realokasi honor per tutor (berdasarkan tutor_aktual_id + split %)
    const [honorSummary] = await pool.query(
      `SELECT t.id, t.nama_lengkap, t.status_kepegawaian,
              COALESCE((SELECT SUM(nominal_honor) FROM sesi_kelas WHERE tutor_utama_id = t.id AND status != 'dibatalkan'), 0) AS honor_rencana_awal,
              COALESCE((SELECT SUM(nominal_honor) FROM sesi_kelas WHERE tutor_aktual_id = t.id AND status != 'dibatalkan'), 0) AS honor_aktual_setelah_pengganti,
              (SELECT COUNT(*) FROM sesi_kelas WHERE tutor_aktual_id = t.id AND status != 'dibatalkan') AS jumlah_sesi_aktual
       FROM tutor t
       WHERE t.status_aktif = 1${tAnd}
       ORDER BY t.nama_lengkap`
    );

    const [sesi] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, sk.nominal_honor, m.nama AS nama_mapel,
              s.nama_lengkap AS nama_siswa, ta.nama_lengkap AS nama_tutor_aktual, sk.tutor_aktual_id
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       WHERE sk.status IN ('terjadwal','berlangsung','selesai')${bId ? ` AND sk.cabang_id = ${bId}` : ''}
       ORDER BY sk.waktu_mulai DESC
       LIMIT 100`
    );
    const [tutor] = await pool.query(`SELECT id, nama_lengkap FROM tutor WHERE status_aktif = 1${bAnd} ORDER BY nama_lengkap`);

    return res.json({ requests, honorSummary, refs: { sesi, tutor } });
  } catch (err) {
    console.error('[SUBSTITUTE] listPengganti:', err);
    return res.status(500).json({ message: 'Gagal memuat data pengajuan pengganti.' });
  }
}

export async function createPengganti(req, res) {
  const { sesi_id, tutor_pengganti_id, mode_bagi_honor, persen_pengganti, alasan } = req.body || {};
  if (!sesi_id || !alasan) {
    return res.status(400).json({ message: 'Sesi dan alasan izin wajib diisi.' });
  }

  try {
    const [[sesi]] = await pool.query('SELECT * FROM sesi_kelas WHERE id = ? LIMIT 1', [sesi_id]);
    if (!sesi) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

    if (tutor_pengganti_id && Number(tutor_pengganti_id) === Number(sesi.tutor_aktual_id)) {
      return res.status(400).json({ message: 'Tutor pengganti tidak boleh sama dengan tutor yang bertugas saat ini.' });
    }

    const mode = mode_bagi_honor === 'persentase_kustom' ? 'persentase_kustom' : 'alih_penuh';
    const pct = mode === 'alih_penuh' ? 100 : Math.min(100, Math.max(1, Number(persen_pengganti || 100)));

    const [result] = await pool.query(
      `INSERT INTO pengajuan_pengganti
         (sesi_id, tutor_asal_id, tutor_pengganti_id, mode_bagi_honor, persen_pengganti, alasan, status)
       VALUES (?, ?, ?, ?, ?, ?, 'menunggu')`,
      [sesi_id, sesi.tutor_aktual_id, tutor_pengganti_id || null, mode, pct, alasan.trim()]
    );

    await recordAuditLog({
      req,
      modul: 'substitute_tutor',
      aksi: 'PENGAJUAN',
      tipeEntitas: 'pengajuan_pengganti',
      idEntitas: result.insertId,
      keterangan: `Pengajuan pengganti sesi #${sesi_id}: ${alasan.trim()} (${pct}% honor)`,
      dataBaru: { sesi_id, tutor_asal_id: sesi.tutor_aktual_id, tutor_pengganti_id, mode, persen_pengganti: pct },
    });

    return res.status(201).json({ id: result.insertId, message: 'Pengajuan pengganti berhasil dibuat.' });
  } catch (err) {
    console.error('[SUBSTITUTE] createPengganti:', err);
    return res.status(500).json({ message: 'Gagal membuat pengajuan pengganti.' });
  }
}

/**
 * Eksekusi pengalihan jadwal & honor otomatis dalam 1 ACID InnoDB Transaction!
 */
export async function completePengganti(req, res) {
  const id = Number(req.params.id);
  const conn = await pool.getConnection();
  try {
    const [[reqRow]] = await conn.query('SELECT * FROM pengajuan_pengganti WHERE id = ? LIMIT 1', [id]);
    if (!reqRow) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    if (!reqRow.tutor_pengganti_id) {
      return res.status(400).json({ message: 'Pilih tutor pengganti terlebih dahulu sebelum menyetujui.' });
    }
    if (reqRow.status === 'selesai') {
      return res.status(409).json({ message: 'Pengalihan honor ini sudah dieksekusi sebelumnya.' });
    }

    const [[sesi]] = await conn.query('SELECT * FROM sesi_kelas WHERE id = ? LIMIT 1', [reqRow.sesi_id]);

    await conn.beginTransaction();
    // 1. Pindahkan hak tutor aktual sesi ke tutor pengganti!
    await conn.query('UPDATE sesi_kelas SET tutor_aktual_id = ? WHERE id = ?', [
      reqRow.tutor_pengganti_id,
      reqRow.sesi_id,
    ]);
    // 2. Tandai pengajuan selesai
    await conn.query(
      "UPDATE pengajuan_pengganti SET status = 'selesai', disetujui_oleh = ?, selesai_pada = NOW() WHERE id = ?",
      [req.user?.sub || null, id]
    );
    await conn.commit();

    const nominalDialihkan = (Number(sesi?.nominal_honor ?? 0) * Number(reqRow.persen_pengganti)) / 100;
    await recordAuditLog({
      req,
      modul: 'substitute_tutor',
      aksi: 'REALOKASI_HONOR',
      tipeEntitas: 'pengajuan_pengganti',
      idEntitas: id,
      keterangan: `Honor sesi #${reqRow.sesi_id} (${nominalDialihkan.toLocaleString('id-ID')}) dialihkan dari tutor #${reqRow.tutor_asal_id} → #${reqRow.tutor_pengganti_id}`,
      dataLama: { tutor_aktual_id: reqRow.tutor_asal_id },
      dataBaru: { tutor_aktual_id: reqRow.tutor_pengganti_id, honor_dialihkan: nominalDialihkan },
    });

    return res.json({
      message: `Sukses! Jadwal & honor Rp ${nominalDialihkan.toLocaleString('id-ID')} otomatis dialihkan ke tutor pengganti.`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[SUBSTITUTE] completePengganti:', err);
    return res.status(500).json({ message: 'Gagal mengeksekusi pengalihan honor.' });
  } finally {
    conn.release();
  }
}

export async function rejectPengganti(req, res) {
  const id = Number(req.params.id);
  try {
    await pool.query("UPDATE pengajuan_pengganti SET status = 'ditolak', disetujui_oleh = ? WHERE id = ?", [
      req.user?.sub || null,
      id,
    ]);
    await recordAuditLog({
      req,
      modul: 'substitute_tutor',
      aksi: 'TOLAK',
      tipeEntitas: 'pengajuan_pengganti',
      idEntitas: id,
      keterangan: `Menolak pengajuan pengganti #${id}`,
    });
    return res.json({ message: 'Pengajuan ditolak.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menolak pengajuan.' });
  }
}
