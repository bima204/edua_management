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
export async function listJurnalMengajar(req, res) {
  try {
    const skWhere = req.activeBranchId ? `WHERE sk.cabang_id = ${Number(req.activeBranchId)}` : '';
    const [rows] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, sk.waktu_selesai, sk.status, sk.catatan,
              m.nama AS nama_mapel, s.nama_lengkap AS nama_siswa,
              ta.nama_lengkap AS nama_tutor
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       LEFT JOIN siswa s ON s.id = sk.siswa_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       ${skWhere}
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
export async function getTodoHub(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const pAnd = bId ? ` AND cabang_id = ${bId}` : '';
    const skAnd = bId ? ` AND sk.cabang_id = ${bId}` : '';
    const tAnd = bId ? ` AND t.cabang_id = ${bId}` : '';

    const [prospek] = await pool.query(
      `SELECT id, nama_lengkap, telepon, tahap, minat_mapel FROM prospek WHERE tahap NOT IN ('bergabung','batal')${pAnd} ORDER BY id DESC LIMIT 10`
    );
    const [pengganti] = await pool.query(
      `SELECT pp.id, pp.alasan, m.nama AS nama_mapel, ta.nama_lengkap AS nama_tutor_asal
       FROM pengajuan_pengganti pp
       JOIN sesi_kelas sk ON sk.id = pp.sesi_id
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       JOIN tutor ta ON ta.id = pp.tutor_asal_id
       WHERE pp.status = 'menunggu'${skAnd}
       ORDER BY pp.id DESC LIMIT 10`
    );
    const [tagihan] = await pool.query(
      `SELECT t.id, t.nomor_tagihan, t.total_tagihan, t.total_dibayar, t.jatuh_tempo, s.nama_lengkap AS nama_siswa
       FROM tagihan t
       JOIN siswa s ON s.id = t.siswa_id
       WHERE t.status IN ('belum_lunas','sebagian')${tAnd}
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

// --- MANAJEMEN PENGGUNA & GANTI PASSWORD ---
import bcrypt from 'bcryptjs';

export async function listPengguna(_req, res) {
  try {
    const [users] = await pool.query(
      `SELECT u.id, u.nama_lengkap, u.email, u.telepon, u.status_kepegawaian, u.status_aktif, u.login_terakhir,
              r.nama AS nama_peran, r.kode AS kode_peran, c.nama AS nama_cabang
       FROM pengguna u
       JOIN peran r ON r.id = u.peran_id
       LEFT JOIN cabang c ON c.id = u.cabang_id
       ORDER BY u.id ASC`
    );
    const [roles] = await pool.query('SELECT id, kode, nama FROM peran ORDER BY id ASC');
    const [cabang] = await pool.query('SELECT id, kode, nama FROM cabang WHERE status_aktif = 1 ORDER BY id ASC');
    return res.json({ users, roles, cabang });
  } catch (err) {
    console.error('[USERS] listPengguna:', err);
    return res.status(500).json({ message: 'Gagal memuat daftar pengguna.' });
  }
}

export async function createPengguna(req, res) {
  const { nama_lengkap, email, telepon, password, peran_id, cabang_id, status_kepegawaian } = req.body || {};
  if (!nama_lengkap || !email || !password || !peran_id) {
    return res.status(400).json({ message: 'Nama, email, kata sandi, dan peran wajib diisi.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
  }

  try {
    const [[cabang]] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
    const finalCabangId = cabang_id ? Number(cabang_id) : (req.user?.cabangId || cabang?.id || 1);
    const hash = await bcrypt.hash(String(password), 10);
    const [result] = await pool.query(
      `INSERT INTO pengguna (cabang_id, peran_id, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [finalCabangId, Number(peran_id), nama_lengkap.trim(), email.trim().toLowerCase(), telepon || null, hash, status_kepegawaian || 'non_pegawai']
    );

    await recordAuditLog({
      req,
      modul: 'pengguna',
      aksi: 'TAMBAH',
      tipeEntitas: 'pengguna',
      idEntitas: result.insertId,
      keterangan: `Menambah pengguna ${nama_lengkap.trim()} (${email.trim()})`,
    });

    return res.status(201).json({ id: result.insertId, message: 'Pengguna berhasil ditambahkan!' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    return res.status(500).json({ message: 'Gagal menambahkan pengguna.' });
  }
}

export async function togglePengguna(req, res) {
  const id = Number(req.params.id);
  if (id === Number(req.user?.sub)) {
    return res.status(400).json({ message: 'Tidak dapat menonaktifkan akun sendiri.' });
  }
  try {
    const [[row]] = await pool.query('SELECT id, nama_lengkap, status_aktif FROM pengguna WHERE id = ? LIMIT 1', [id]);
    if (!row) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

    const next = row.status_aktif ? 0 : 1;
    await pool.query('UPDATE pengguna SET status_aktif = ? WHERE id = ?', [next, id]);
    await recordAuditLog({
      req,
      modul: 'pengguna',
      aksi: 'UBAH_STATUS',
      tipeEntitas: 'pengguna',
      idEntitas: id,
      keterangan: `Status pengguna ${row.nama_lengkap}: ${next ? 'Aktif' : 'Nonaktif'}`,
    });
    return res.json({ message: 'Status pengguna diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui status pengguna.' });
  }
}

export async function changePassword(req, res) {
  const { password_lama, password_baru } = req.body || {};
  if (!password_lama || !password_baru || String(password_baru).length < 6) {
    return res.status(400).json({ message: 'Password lama wajib diisi dan password baru minimal 6 karakter.' });
  }
  try {
    const [[user]] = await pool.query('SELECT id, kata_sandi, nama_lengkap FROM pengguna WHERE id = ? LIMIT 1', [req.user.sub]);
    if (!user || !(await bcrypt.compare(String(password_lama), user.kata_sandi))) {
      return res.status(400).json({ message: 'Password lama tidak sesuai.' });
    }
    const hash = await bcrypt.hash(String(password_baru), 10);
    await pool.query('UPDATE pengguna SET kata_sandi = ? WHERE id = ?', [hash, user.id]);
    await recordAuditLog({
      req,
      modul: 'autentikasi',
      aksi: 'GANTI_PASSWORD',
      tipeEntitas: 'pengguna',
      idEntitas: user.id,
      keterangan: `${user.nama_lengkap} mengganti kata sandi akun`,
    });
    return res.json({ message: 'Kata sandi berhasil diperbarui!' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal mengganti kata sandi.' });
  }
}
