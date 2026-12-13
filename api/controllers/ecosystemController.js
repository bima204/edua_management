import crypto from 'crypto';
import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

/**
 * Middleware autentikasi server-to-server menggunakan header x-api-key.
 * Digunakan oleh EduA Exam saat mengirim webhook skor ujian.
 */
export async function verifyApiKey(req, res, next) {
  const key = String(req.headers['x-api-key'] || '').trim();
  if (!key) {
    return res.status(401).json({ message: 'Header x-api-key wajib disertakan.' });
  }
  try {
    const [[row]] = await pool.query(
      'SELECT * FROM kunci_api WHERE api_key = ? AND status_aktif = 1 LIMIT 1',
      [key]
    );
    if (!row) {
      return res.status(403).json({ message: 'API Key tidak valid atau nonaktif.' });
    }
    await pool.query('UPDATE kunci_api SET terakhir_dipakai = NOW() WHERE id = ?', [row.id]);
    req.apiClient = row;
    return next();
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memverifikasi API Key.' });
  }
}

/**
 * Endpoint publik untuk Landing Page EduA (1 sumber kebenaran dari Management).
 * GET /api/public/landing-config
 */
export async function getLandingConfig(_req, res) {
  try {
    const [settingsRows] = await pool.query('SELECT kunci, nilai FROM pengaturan_aplikasi');
    const brand = {};
    for (const r of settingsRows) brand[r.kunci] = r.nilai;

    const [cabang] = await pool.query(
      'SELECT id, kode, nama, alamat, telepon FROM cabang WHERE status_aktif = 1 ORDER BY id ASC'
    );
    const [program] = await pool.query(
      'SELECT id, nama, deskripsi FROM program_belajar WHERE status_aktif = 1 ORDER BY id ASC'
    );
    const [mapel] = await pool.query(
      'SELECT id, kode, nama FROM mata_pelajaran WHERE status_aktif = 1 ORDER BY nama ASC'
    );
    const [paket] = await pool.query(
      'SELECT id, program_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga FROM paket_belajar WHERE status_aktif = 1 ORDER BY harga ASC'
    );

    return res.json({
      brand: {
        nama: brand.nama_brand || 'EduA Indonesia',
        warnaUtama: brand.warna_utama || '#203989',
        warnaAksen: brand.warna_aksen || '#E41A2C',
      },
      cabang,
      program,
      mataPelajaran: mapel,
      paket,
      intakeEndpoint: '/api/public/intake',
    });
  } catch (err) {
    console.error('[ECOSYSTEM] getLandingConfig:', err);
    return res.status(500).json({ message: 'Gagal memuat konfigurasi landing page.' });
  }
}

/**
 * Daftar cabang untuk Branch Switcher di topbar.
 */
export async function listCabang(_req, res) {
  try {
    const [cabang] = await pool.query('SELECT * FROM cabang ORDER BY id ASC');
    return res.json({ cabang });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat daftar cabang.' });
  }
}

export async function createCabang(req, res) {
  const { kode, nama, alamat, telepon } = req.body || {};
  if (!kode || !nama) {
    return res.status(400).json({ message: 'Kode dan nama cabang wajib diisi.' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO cabang (kode, nama, alamat, telepon, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [kode.trim().toUpperCase(), nama.trim(), alamat || null, telepon || null]
    );
    const cabangId = result.insertId;

    // Auto-buat bagan akun (COA) 3-level default untuk cabang baru
    const headers = [
      ['1-00000', 'ASET', 'aset', 'debet'],
      ['2-00000', 'KEWAJIBAN', 'kewajiban', 'kredit'],
      ['3-00000', 'MODAL', 'modal', 'kredit'],
      ['4-00000', 'PENDAPATAN', 'pendapatan', 'kredit'],
      ['5-00000', 'BEBAN OPERASIONAL', 'beban', 'debet'],
    ];
    const map = {};
    for (const [k, n, t, s] of headers) {
      const [r] = await conn.query(
        'INSERT INTO bagan_akun (cabang_id, induk_id, kode_akun, nama_akun, tipe_akun, saldo_normal, is_header, status_aktif) VALUES (?, NULL, ?, ?, ?, ?, 1, 1)',
        [cabangId, k, n, t, s]
      );
      map[k] = r.insertId;
    }
    const children = [
      ['1-10101', '1-00000', 'Kas Tunai', 'aset', 'debet'],
      ['1-10102', '1-00000', 'Bank BCA / Utama', 'aset', 'debet'],
      ['1-10103', '1-00000', 'Saldo Payment Gateway (QRIS/VA)', 'aset', 'debet'],
      ['1-10201', '1-00000', 'Piutang Siswa', 'aset', 'debet'],
      ['2-10101', '2-00000', 'Pendapatan Diterima Dimuka', 'kewajiban', 'kredit'],
      ['3-10101', '3-00000', 'Modal Disetor', 'modal', 'kredit'],
      ['4-10101', '4-00000', 'Pendapatan Jasa Bimbel', 'pendapatan', 'kredit'],
      ['4-10201', '4-00000', 'Pendapatan Lain-Lain (Buku/Modul)', 'pendapatan', 'kredit'],
      ['5-10101', '5-00000', 'Beban Gaji Karyawan Tetap', 'beban', 'debet'],
      ['5-10102', '5-00000', 'Beban Honor Tutor Tidak Tetap', 'beban', 'debet'],
      ['5-10201', '5-00000', 'Beban Operasional & Utilitas', 'beban', 'debet'],
    ];
    for (const [k, induk, n, t, s] of children) {
      await conn.query(
        'INSERT INTO bagan_akun (cabang_id, induk_id, kode_akun, nama_akun, tipe_akun, saldo_normal, is_header, status_aktif) VALUES (?, ?, ?, ?, ?, ?, 0, 1)',
        [cabangId, map[induk], k, n, t, s]
      );
    }

    await conn.commit();
    await recordAuditLog({
      req,
      modul: 'cabang',
      aksi: 'TAMBAH',
      tipeEntitas: 'cabang',
      idEntitas: cabangId,
      keterangan: `Menambah cabang baru ${kode.toUpperCase()} - ${nama}`,
    });
    return res.status(201).json({ id: cabangId, message: 'Cabang baru & bagan akun default berhasil ditambahkan.' });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: `Kode cabang "${kode}" sudah terdaftar.` });
    }
    return res.status(500).json({ message: 'Gagal menambahkan cabang.' });
  } finally {
    conn.release();
  }
}

// --- API KEYS MANAGEMENT ---
export async function listApiKeys(_req, res) {
  try {
    const [keys] = await pool.query(
      'SELECT id, nama_integrasi, layanan, api_key, status_aktif, terakhir_dipakai, dibuat_pada FROM kunci_api ORDER BY id DESC'
    );
    return res.json({ keys });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat API Keys.' });
  }
}

export async function createApiKey(req, res) {
  const { nama_integrasi, layanan } = req.body || {};
  if (!nama_integrasi) {
    return res.status(400).json({ message: 'Nama integrasi wajib diisi.' });
  }
  try {
    const validLayanan = ['landing_page', 'edua_exam', 'lainnya'].includes(layanan) ? layanan : 'edua_exam';
    const rawKey = `edua_${validLayanan === 'edua_exam' ? 'exm' : 'web'}_${crypto.randomBytes(18).toString('hex')}`;
    const [result] = await pool.query(
      'INSERT INTO kunci_api (nama_integrasi, layanan, api_key, status_aktif) VALUES (?, ?, ?, 1)',
      [nama_integrasi.trim(), validLayanan, rawKey]
    );
    await recordAuditLog({
      req,
      modul: 'ekosistem',
      aksi: 'BUAT_API_KEY',
      tipeEntitas: 'kunci_api',
      idEntitas: result.insertId,
      keterangan: `Membuat API Key untuk ${nama_integrasi.trim()} (${validLayanan})`,
    });
    return res.status(201).json({ id: result.insertId, api_key: rawKey, message: 'API Key berhasil dibuat.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal membuat API Key.' });
  }
}

export async function deleteApiKey(req, res) {
  const id = Number(req.params.id);
  await pool.query('DELETE FROM kunci_api WHERE id = ?', [id]);
  await recordAuditLog({
    req,
    modul: 'ekosistem',
    aksi: 'HAPUS_API_KEY',
    tipeEntitas: 'kunci_api',
    idEntitas: id,
    keterangan: `Menghapus API Key #${id}`,
  });
  return res.json({ message: 'API Key dihapus.' });
}

// --- JEMBATAN WEBHOOK EDUA EXAM ---
export async function receiveExamResult(req, res) {
  const {
    referensi_exam,
    nama_peserta,
    email_peserta,
    nama_ujian,
    skor_listening,
    skor_structure,
    skor_reading,
    skor_total,
    level_cefr,
    url_sertifikat,
    selesai_pada,
    cabang_id,
  } = req.body || {};

  if (!nama_peserta || skor_total === undefined) {
    return res.status(400).json({ message: 'nama_peserta dan skor_total wajib diisi.' });
  }

  try {
    // Otomatis tautkan ke siswa jika email cocok
    let siswaId = null;
    if (email_peserta) {
      const [[s]] = await pool.query('SELECT id FROM siswa WHERE email = ? LIMIT 1', [email_peserta]);
      siswaId = s?.id ?? null;
    }

    const [result] = await pool.query(
      `INSERT INTO hasil_ujian_eksternal
         (cabang_id, siswa_id, referensi_exam, nama_peserta, email_peserta, nama_ujian,
          skor_listening, skor_structure, skor_reading, skor_total, level_cefr, url_sertifikat, selesai_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         skor_total = VALUES(skor_total),
         level_cefr = VALUES(level_cefr),
         url_sertifikat = VALUES(url_sertifikat)`,
      [
        cabang_id || null,
        siswaId,
        referensi_exam || null,
        nama_peserta.trim(),
        email_peserta || null,
        nama_ujian || 'TOEFL ITP',
        skor_listening ?? null,
        skor_structure ?? null,
        skor_reading ?? null,
        Number(skor_total),
        level_cefr || null,
        url_sertifikat || null,
        selesai_pada || null,
      ]
    );

    return res.status(201).json({ id: result.insertId, message: 'Hasil ujian dari EduA Exam berhasil diterima.' });
  } catch (err) {
    console.error('[EXAM_BRIDGE] receiveExamResult:', err);
    return res.status(500).json({ message: 'Gagal menyimpan hasil ujian.' });
  }
}

export async function listExamResults(_req, res) {
  try {
    const [results] = await pool.query(
      `SELECT h.*, s.nis, c.nama AS nama_cabang
       FROM hasil_ujian_eksternal h
       LEFT JOIN siswa s ON s.id = h.siswa_id
       LEFT JOIN cabang c ON c.id = h.cabang_id
       ORDER BY h.diterima_pada DESC
       LIMIT 100`
    );
    return res.json({ results });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat hasil ujian EduA Exam.' });
  }
}
