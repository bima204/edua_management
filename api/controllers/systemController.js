import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

// --- PENGATURAN APLIKASI (Branding & White-Label Words) ---
export async function getSettings(_req, res) {
  try {
    const [rows] = await pool.query('SELECT kunci, nilai FROM pengaturan_aplikasi ORDER BY kunci');
    const settings = {};
    for (const r of rows) settings[r.kunci] = r.nilai;
    return res.json({ settings });
  } catch (err) {
    console.error('[SETTINGS] getSettings:', err);
    return res.status(500).json({ message: 'Gagal memuat pengaturan.' });
  }
}

export async function updateSettings(req, res) {
  const updates = req.body?.settings;
  if (!updates || typeof updates !== 'object') {
    return res.status(400).json({ message: 'Payload pengaturan tidak valid.' });
  }

  const conn = await pool.getConnection();
  try {
    const [[cabang]] = await conn.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
    const cabangId = req.user?.cabangId || cabang?.id || 1;

    await conn.beginTransaction();
    for (const [kunci, nilai] of Object.entries(updates)) {
      await conn.query(
        `INSERT INTO pengaturan_aplikasi (cabang_id, kunci, nilai)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
        [cabangId, kunci, String(nilai ?? '')]
      );
    }
    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'pengaturan',
      aksi: 'UBAH',
      tipeEntitas: 'pengaturan_aplikasi',
      keterangan: `Memperbarui ${Object.keys(updates).length} pengaturan branding/terminologi`,
      dataBaru: updates,
    });

    return res.json({ message: 'Pengaturan berhasil disimpan!' });
  } catch (err) {
    await conn.rollback();
    console.error('[SETTINGS] updateSettings:', err);
    return res.status(500).json({ message: 'Gagal menyimpan pengaturan.' });
  } finally {
    conn.release();
  }
}

// --- JURNAL MENGAJAR DIGITAL ---
export async function listJurnalMengajar(_req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, sk.waktu_selesai, sk.status, sk.catatan,
              m.nama AS nama_mapel, s.nama_lengkap AS nama_siswa,
              ta.nama_lengkap AS nama_tutor
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       ORDER BY sk.waktu_mulai DESC
       LIMIT 100`
    );
    return res.json({ sesi: rows });
  } catch (err) {
    console.error('[JURNAL] list:', err);
    return res.status(500).json({ message: 'Gagal memuat jurnal mengajar.' });
  }
}

export async function saveJurnalMengajar(req, res) {
  const id = Number(req.params.id);
  const { catatan, tandai_selesai } = req.body || {};
  if (!catatan || !catatan.trim()) {
    return res.status(400).json({ message: 'Catatan topik & evaluasi materi wajib diisi.' });
  }

  try {
    const statusSql = tandai_selesai ? ", status = 'selesai'" : '';
    await pool.query(`UPDATE sesi_kelas SET catatan = ?${statusSql} WHERE id = ?`, [catatan.trim(), id]);

    await recordAuditLog({
      req,
      modul: 'jurnal_mengajar',
      aksi: tandai_selesai ? 'SELESAI_JURNAL' : 'SIMPAN_JURNAL',
      tipeEntitas: 'sesi_kelas',
      idEntitas: id,
      keterangan: `Mengisi jurnal sesi #${id}: ${catatan.trim().slice(0, 80)}`,
    });

    return res.json({
      message: tandai_selesai
        ? 'Jurnal disimpan & sesi ditandai SELESAI!'
        : 'Catatan jurnal mengajar disimpan.',
    });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menyimpan jurnal mengajar.' });
  }
}

// --- TO-DO & FOLLOW-UP HUB ---
export async function getTodoHub(_req, res) {
  try {
    const [prospek] = await pool.query(
      "SELECT id, nama_lengkap, telepon, tahap, minat_mapel FROM prospek WHERE tahap NOT IN ('bergabung','batal') ORDER BY id DESC LIMIT 10"
    );
    const [pengganti] = await pool.query(
      `SELECT pp.id, pp.alasan, m.nama AS nama_mapel, ta.nama_lengkap AS nama_tutor_asal
       FROM pengajuan_pengganti pp
       JOIN sesi_kelas sk ON sk.id = pp.sesi_id
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       JOIN tutor ta ON ta.id = pp.tutor_asal_id
       WHERE pp.status = 'menunggu'
       ORDER BY pp.id DESC LIMIT 10`
    );
    const [tagihan] = await pool.query(
      `SELECT t.id, t.nomor_tagihan, t.total_tagihan, t.total_dibayar, t.jatuh_tempo, s.nama_lengkap AS nama_siswa
       FROM tagihan t
       JOIN siswa s ON s.id = t.siswa_id
       WHERE t.status IN ('belum_lunas','sebagian')
       ORDER BY t.jatuh_tempo ASC LIMIT 10`
    );

    return res.json({ prospek, pengganti, tagihan });
  } catch (err) {
    console.error('[TODO] hub:', err);
    return res.status(500).json({ message: 'Gagal memuat ringkasan tugas harian.' });
  }
}

// --- PORTAL MANDIRI SISWA / WALI (Kode Akses 6 Digit) ---
export async function getStudentPortal(req, res) {
  const code = String(req.body?.kode_akses || '').trim();
  if (!/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Masukkan tepat 6 digit kode akses wali.' });
  }

  try {
    const [[siswa]] = await pool.query(
      `SELECT id, nis, nama_lengkap, asal_sekolah, jenjang_kelas, status
       FROM siswa WHERE kode_akses_wali = ? LIMIT 1`,
      [code]
    );
    if (!siswa) {
      return res.status(404).json({ message: 'Kode akses tidak ditemukan.' });
    }

    const [sesi] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, sk.waktu_selesai, sk.status, sk.catatan,
              m.nama AS nama_mapel, ta.nama_lengkap AS nama_tutor
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       WHERE sk.siswa_id = ?
       ORDER BY sk.waktu_mulai DESC
       LIMIT 20`,
      [siswa.id]
    );

    const [tagihan] = await pool.query(
      `SELECT id, nomor_tagihan, total_tagihan, total_dibayar, jatuh_tempo, status
       FROM tagihan WHERE siswa_id = ? ORDER BY id DESC LIMIT 10`,
      [siswa.id]
    );

    return res.json({ siswa, sesi, tagihan });
  } catch (err) {
    console.error('[PORTAL] getStudentPortal:', err);
    return res.status(500).json({ message: 'Gagal memuat portal siswa.' });
  }
}
