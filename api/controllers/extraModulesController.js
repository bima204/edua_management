import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

// --- PAKET BELAJAR & ENROLLMENT ---
export async function listPaket(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const prWhere = bId ? `WHERE pr.cabang_id = ${bId}` : '';
    const ppWhere = bId ? `WHERE pp.cabang_id = ${bId}` : '';
    const bAnd = bId ? ` AND cabang_id = ${bId}` : '';

    const [paket] = await pool.query(
      `SELECT p.*, pr.nama AS nama_program, m.nama AS nama_mapel
       FROM paket_belajar p
       JOIN program_belajar pr ON pr.id = p.program_id
       LEFT JOIN mata_pelajaran m ON m.id = p.mapel_id
       ${prWhere}
       ORDER BY p.id DESC`
    );
    const [enrollment] = await pool.query(
      `SELECT pp.*, s.nama_lengkap AS nama_siswa, s.nis, pk.nama AS nama_paket
       FROM pendaftaran_paket pp
       JOIN siswa s ON s.id = pp.siswa_id
       JOIN paket_belajar pk ON pk.id = pp.paket_id
       ${ppWhere}
       ORDER BY pp.id DESC LIMIT 100`
    );
    const [program] = await pool.query(`SELECT id, nama FROM program_belajar WHERE status_aktif = 1${bAnd} ORDER BY nama`);
    const [mapel] = await pool.query(`SELECT id, nama FROM mata_pelajaran WHERE status_aktif = 1${bAnd} ORDER BY nama`);
    const [siswa] = await pool.query(`SELECT id, nis, nama_lengkap FROM siswa WHERE status = 'aktif'${bAnd} ORDER BY nama_lengkap`);
    return res.json({ paket, enrollment, refs: { program, mapel, siswa } });
  } catch (err) {
    console.error('[PAKET] list:', err);
    return res.status(500).json({ message: 'Gagal memuat paket belajar.' });
  }
}

export async function createPaket(req, res) {
  const { program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga } = req.body || {};
  if (!program_id || !nama || Number(harga) < 0) {
    return res.status(400).json({ message: 'Program, nama paket, dan harga wajib valid.' });
  }
  try {
    const [result] = await pool.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, status_aktif)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [Number(program_id), mapel_id ? Number(mapel_id) : null, nama.trim(), tipe_tagihan || 'kuota', Number(jumlah_sesi || 8), Number(masa_berlaku_hari || 30), Number(harga || 0)]
    );
    await recordAuditLog({ req, modul: 'paket_belajar', aksi: 'TAMBAH', tipeEntitas: 'paket_belajar', idEntitas: result.insertId, keterangan: `Menambah paket ${nama.trim()}` });
    return res.status(201).json({ id: result.insertId, message: 'Paket belajar ditambahkan.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menambahkan paket belajar.' });
  }
}

export async function enrollSiswaPaket(req, res) {
  const { siswa_id, paket_id } = req.body || {};
  if (!siswa_id || !paket_id) return res.status(400).json({ message: 'Pilih siswa dan paket belajar.' });

  const conn = await pool.getConnection();
  try {
    const [[paket]] = await conn.query('SELECT * FROM paket_belajar WHERE id = ? LIMIT 1', [paket_id]);
    if (!paket) return res.status(404).json({ message: 'Paket tidak ditemukan.' });

    const cabangId = await getCabangId(req);
    const expDate = new Date(Date.now() + Number(paket.masa_berlaku_hari || 30) * 86400000).toISOString().slice(0, 10);
    const noTagihan = `INV-${Date.now().toString().slice(-7)}`;

    await conn.beginTransaction();
    const [enr] = await conn.query(
      `INSERT INTO pendaftaran_paket (cabang_id, siswa_id, paket_id, total_sesi, sisa_sesi, tanggal_kadaluarsa, status)
       VALUES (?, ?, ?, ?, ?, ?, 'aktif')`,
      [cabangId, Number(siswa_id), Number(paket_id), paket.jumlah_sesi, paket.jumlah_sesi, expDate]
    );
    await conn.query(
      `INSERT INTO tagihan (cabang_id, nomor_tagihan, siswa_id, pendaftaran_id, total_tagihan, total_dibayar, jatuh_tempo, status)
       VALUES (?, ?, ?, ?, ?, 0, ?, 'belum_lunas')`,
      [cabangId, noTagihan, Number(siswa_id), enr.insertId, paket.harga, expDate]
    );
    await conn.commit();

    await recordAuditLog({ req, modul: 'pendaftaran_paket', aksi: 'ENROLL', tipeEntitas: 'pendaftaran_paket', idEntitas: enr.insertId, keterangan: `Enroll paket ${paket.nama} + tagihan ${noTagihan}` });
    return res.status(201).json({ message: `Siswa terdaftar di ${paket.nama}! Tagihan ${noTagihan} otomatis diterbitkan.` });
  } catch (err) {
    await conn.rollback();
    console.error('[PAKET] enroll:', err);
    return res.status(500).json({ message: 'Gagal mendaftarkan paket.' });
  } finally {
    conn.release();
  }
}

// --- INVENTARIS & PENJUALAN LAIN (OTHER INCOME + AUTO-JURNAL) ---
export async function listOtherIncome(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const bWhere = bId ? `WHERE cabang_id = ${bId}` : '';
    const plWhere = bId ? `WHERE pl.cabang_id = ${bId}` : '';
    const sAnd = bId ? ` AND cabang_id = ${bId}` : '';

    const [barang] = await pool.query(`SELECT * FROM barang_inventaris ${bWhere} ORDER BY id DESC`);
    const [penjualan] = await pool.query(
      `SELECT pl.*, b.nama_barang, s.nama_lengkap AS nama_siswa
       FROM penjualan_lain pl
       JOIN barang_inventaris b ON b.id = pl.barang_id
       LEFT JOIN siswa s ON s.id = pl.siswa_id
       ${plWhere}
       ORDER BY pl.id DESC LIMIT 100`
    );
    const [siswa] = await pool.query(`SELECT id, nama_lengkap FROM siswa WHERE status = 'aktif'${sAnd} ORDER BY nama_lengkap`);
    return res.json({ barang, penjualan, refs: { siswa } });
  } catch (err) {
    console.error('[OTHER_INCOME] list:', err);
    return res.status(500).json({ message: 'Gagal memuat inventaris & penjualan lain.' });
  }
}

export async function createBarang(req, res) {
  const { kode_barang, nama_barang, kategori, harga_jual, stok, batas_minimum } = req.body || {};
  if (!kode_barang || !nama_barang) return res.status(400).json({ message: 'Kode dan nama barang wajib diisi.' });
  try {
    const cabangId = await getCabangId(req);
    const [result] = await pool.query(
      `INSERT INTO barang_inventaris (cabang_id, kode_barang, nama_barang, kategori, harga_jual, stok, batas_minimum)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cabangId, kode_barang.trim().toUpperCase(), nama_barang.trim(), kategori || 'Modul / Buku', Number(harga_jual || 0), Number(stok || 0), Number(batas_minimum || 5)]
    );
    return res.status(201).json({ id: result.insertId, message: 'Barang inventaris berhasil ditambahkan.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Kode barang sudah ada.' });
    return res.status(500).json({ message: 'Gagal menambah barang.' });
  }
}

export async function recordPenjualanLain(req, res) {
  const { barang_id, siswa_id, jumlah, metode } = req.body || {};
  const qty = Math.max(1, Number(jumlah || 1));
  const conn = await pool.getConnection();
  try {
    const [[barang]] = await conn.query('SELECT * FROM barang_inventaris WHERE id = ? LIMIT 1', [barang_id]);
    if (!barang) return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    if (barang.stok < qty) return res.status(400).json({ message: `Stok tidak cukup (tersisa ${barang.stok}).` });

    const total = Number(barang.harga_jual) * qty;
    const kodeKas = metode === 'transfer_manual' ? '1-10102' : metode === 'qris_dinamis' ? '1-10103' : '1-10101';
    const [[akunKas]] = await conn.query('SELECT id, nama_akun FROM bagan_akun WHERE kode_akun = ? LIMIT 1', [kodeKas]);
    const [[akunPend]] = await conn.query("SELECT id, nama_akun FROM bagan_akun WHERE kode_akun = '4-10201' LIMIT 1");

    await conn.beginTransaction();
    await conn.query('UPDATE barang_inventaris SET stok = stok - ? WHERE id = ?', [qty, barang.id]);
    const [sale] = await conn.query(
      `INSERT INTO penjualan_lain (cabang_id, barang_id, siswa_id, jumlah, harga_satuan, total_nominal, metode)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [barang.cabang_id, barang.id, siswa_id || null, qty, barang.harga_jual, total, metode || 'tunai']
    );

    if (akunKas && akunPend && total > 0) {
      const refNo = `OTH-${Date.now().toString().slice(-8)}`;
      const today = new Date().toISOString().slice(0, 10);
      const [je] = await conn.query(
        `INSERT INTO jurnal_umum (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, id_sumber, keterangan, total_debet, total_kredit, dibuat_oleh)
         VALUES (?, ?, ?, 'penjualan_lain', ?, ?, ?, ?, ?)`,
        [barang.cabang_id, refNo, today, String(sale.insertId), `Penjualan ${qty}x ${barang.nama_barang}`, total, total, req.user?.sub || null]
      );
      await conn.query('INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit) VALUES (?, ?, ?, 0)', [je.insertId, akunKas.id, total]);
      await conn.query('INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit) VALUES (?, ?, 0, ?)', [je.insertId, akunPend.id, total]);
    }
    await conn.commit();

    await recordAuditLog({ req, modul: 'other_income', aksi: 'JUAL_AUTO_JURNAL', tipeEntitas: 'penjualan_lain', idEntitas: sale.insertId, keterangan: `Penjualan ${qty}x ${barang.nama_barang} (Rp ${total.toLocaleString('id-ID')})` });
    return res.status(201).json({ message: `Penjualan ${qty}x ${barang.nama_barang} berhasil + stok berkurang & Auto-Jurnal diposting!` });
  } catch (err) {
    await conn.rollback();
    console.error('[OTHER_INCOME] sell:', err);
    return res.status(500).json({ message: 'Gagal mencatat penjualan.' });
  } finally {
    conn.release();
  }
}

// --- HARI LIBUR & ULASAN DUA ARAH (TWO-WAY REVIEWS) ---
export async function listReviewsAndHolidays(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const hWhere = bId ? `WHERE cabang_id = ${bId}` : '';
    const uWhere = bId ? `WHERE (s.cabang_id = ${bId} OR t.cabang_id = ${bId})` : '';
    const bAnd = bId ? ` AND cabang_id = ${bId}` : '';

    const [holidays] = await pool.query(`SELECT * FROM hari_libur ${hWhere} ORDER BY tanggal ASC`);
    const [reviews] = await pool.query(
      `SELECT u.*, s.nama_lengkap AS nama_siswa, t.nama_lengkap AS nama_tutor
       FROM ulasan_sesi u
       LEFT JOIN siswa s ON s.id = u.siswa_id
       LEFT JOIN tutor t ON t.id = u.tutor_id
       ${uWhere}
       ORDER BY u.id DESC LIMIT 100`
    );
    const [siswa] = await pool.query(`SELECT id, nama_lengkap FROM siswa WHERE status = 'aktif'${bAnd} ORDER BY nama_lengkap`);
    const [tutor] = await pool.query(`SELECT id, nama_lengkap FROM tutor WHERE status_aktif = 1${bAnd} ORDER BY nama_lengkap`);
    return res.json({ holidays, reviews, refs: { siswa, tutor } });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat data ulasan & hari libur.' });
  }
}

export async function createHoliday(req, res) {
  const { tanggal, nama_libur, sumber } = req.body || {};
  if (!tanggal || !nama_libur) return res.status(400).json({ message: 'Tanggal dan nama hari libur wajib diisi.' });
  try {
    const cabangId = await getCabangId(req);
    await pool.query(
      'INSERT INTO hari_libur (cabang_id, tanggal, nama_libur, sumber) VALUES (?, ?, ?, ?)',
      [cabangId, tanggal, nama_libur.trim(), sumber || 'Lembaga']
    );
    return res.status(201).json({ message: 'Hari libur ditambahkan.' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Tanggal libur sudah terdaftar.' });
    return res.status(500).json({ message: 'Gagal menambah hari libur.' });
  }
}

export async function deleteHoliday(req, res) {
  await pool.query('DELETE FROM hari_libur WHERE id = ?', [Number(req.params.id)]);
  return res.json({ message: 'Hari libur dihapus.' });
}

export async function createReview(req, res) {
  const { siswa_id, tutor_id, arah_ulasan, rating, komentar } = req.body || {};
  if (!komentar || !komentar.trim()) return res.status(400).json({ message: 'Komentar ulasan wajib diisi.' });
  try {
    await pool.query(
      'INSERT INTO ulasan_sesi (siswa_id, tutor_id, arah_ulasan, rating, komentar) VALUES (?, ?, ?, ?, ?)',
      [siswa_id || null, tutor_id || null, arah_ulasan || 'tutor_ke_siswa', Math.min(5, Math.max(1, Number(rating || 5))), komentar.trim()]
    );
    return res.status(201).json({ message: 'Ulasan evaluasi dua arah disimpan!' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menyimpan ulasan.' });
  }
}
