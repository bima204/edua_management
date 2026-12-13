import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

async function getCabangId(req) {
  if (req.body?.cabang_id && req.user?.role === 'owner') return Number(req.body.cabang_id);
  if (req.activeBranchId) return Number(req.activeBranchId);
  if (req.user?.cabangId) return Number(req.user.cabangId);
  const [rows] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return rows[0]?.id ?? 1;
}

async function getAccountIdByCode(conn, cabangId, kodeAkun) {
  const [[row]] = await conn.query(
    'SELECT id FROM bagan_akun WHERE cabang_id = ? AND kode_akun = ? LIMIT 1',
    [cabangId, kodeAkun]
  );
  if (row?.id) return row.id;
  const [[fallback]] = await conn.query(
    'SELECT id FROM bagan_akun WHERE kode_akun = ? LIMIT 1',
    [kodeAkun]
  );
  return fallback?.id ?? null;
}

/**
 * Helper ACID Double-Entry Journal Posting.
 * Menjamin total_debet === total_kredit dan > 0 sebelum insert.
 */
async function postJournalEntry(conn, { cabangId, tanggal, modulSumber, idSumber, keterangan, lines, dibuatOleh }) {
  let totalDebet = 0;
  let totalKredit = 0;
  for (const l of lines) {
    totalDebet += Number(l.debet || 0);
    totalKredit += Number(l.kredit || 0);
  }
  totalDebet = Math.round(totalDebet * 100) / 100;
  totalKredit = Math.round(totalKredit * 100) / 100;

  if (totalDebet <= 0 || totalDebet !== totalKredit) {
    throw new Error(`Jurnal tidak seimbang! Debet (${totalDebet}) ≠ Kredit (${totalKredit}).`);
  }

  const refNo = `JRN-${Date.now().toString().slice(-8)}-${Math.floor(10 + Math.random() * 89)}`;
  const [je] = await conn.query(
    `INSERT INTO jurnal_umum
       (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, id_sumber, keterangan, total_debet, total_kredit, dibuat_oleh)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [cabangId, refNo, tanggal, modulSumber, idSumber ? String(idSumber) : null, keterangan, totalDebet, totalKredit, dibuatOleh]
  );

  for (const l of lines) {
    await conn.query(
      'INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES (?, ?, ?, ?, ?)',
      [je.insertId, l.akun_id, Number(l.debet || 0), Number(l.kredit || 0), l.catatan || null]
    );
  }

  return { jurnalId: je.insertId, refNo, totalDebet };
}

// --- TAGIHAN & PEMBAYARAN ---
export async function listTagihan(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const tWhere = bId ? `WHERE t.cabang_id = ${bId}` : '';
    const sAnd = bId ? ` AND cabang_id = ${bId}` : '';

    const [tagihan] = await pool.query(
      `SELECT t.*, s.nama_lengkap AS nama_siswa, s.nis
       FROM tagihan t
       JOIN siswa s ON s.id = t.siswa_id
       ${tWhere}
       ORDER BY t.id DESC`
    );
    const [siswa] = await pool.query(`SELECT id, nis, nama_lengkap FROM siswa WHERE status = 'aktif'${sAnd} ORDER BY nama_lengkap`);
    const [pembayaran] = await pool.query(
      `SELECT p.*, t.nomor_tagihan, s.nama_lengkap AS nama_siswa
       FROM pembayaran p
       JOIN tagihan t ON t.id = p.tagihan_id
       JOIN siswa s ON s.id = t.siswa_id
       ${tWhere}
       ORDER BY p.id DESC
       LIMIT 50`
    );
    return res.json({ tagihan, pembayaran, refs: { siswa } });
  } catch (err) {
    console.error('[FINANCE] listTagihan:', err);
    return res.status(500).json({ message: 'Gagal memuat data tagihan.' });
  }
}

export async function createTagihan(req, res) {
  const { siswa_id, total_tagihan, jatuh_tempo } = req.body || {};
  const total = Number(total_tagihan || 0);
  if (!siswa_id || !jatuh_tempo || Number.isNaN(total) || total <= 0) {
    return res.status(400).json({ message: 'Siswa, jatuh tempo, dan nominal tagihan (> 0) wajib diisi.' });
  }

  try {
    const cabangId = await getCabangId(req);
    const noTagihan = `INV-${Date.now().toString().slice(-7)}`;
    const [result] = await pool.query(
      `INSERT INTO tagihan (cabang_id, nomor_tagihan, siswa_id, total_tagihan, total_dibayar, jatuh_tempo, status)
       VALUES (?, ?, ?, ?, 0.00, ?, 'belum_lunas')`,
      [cabangId, noTagihan, siswa_id, total, jatuh_tempo]
    );
    await recordAuditLog({
      req,
      modul: 'keuangan',
      aksi: 'BUAT_TAGIHAN',
      tipeEntitas: 'tagihan',
      idEntitas: result.insertId,
      keterangan: `Membuat tagihan ${noTagihan} sebesar Rp ${total.toLocaleString('id-ID')}`,
      dataBaru: { noTagihan, siswa_id, total, jatuh_tempo },
    });
    return res.status(201).json({ id: result.insertId, nomor_tagihan: noTagihan, message: `Tagihan ${noTagihan} berhasil dibuat.` });
  } catch (err) {
    console.error('[FINANCE] createTagihan:', err);
    return res.status(500).json({ message: 'Gagal membuat tagihan.' });
  }
}

/**
 * Catat pembayaran + Automated Double-Entry Journal Posting dalam 1 transaksi InnoDB!
 */
export async function recordPembayaran(req, res) {
  const tagihanId = Number(req.params.id);
  const { nominal, metode } = req.body || {};
  const bayar = Number(nominal || 0);
  if (Number.isNaN(bayar) || bayar <= 0) {
    return res.status(400).json({ message: 'Nominal pembayaran harus lebih dari 0.' });
  }

  const validMetode = ['tunai', 'transfer_manual', 'qris_dinamis', 'virtual_account'];
  const finalMetode = validMetode.includes(metode) ? metode : 'tunai';

  const conn = await pool.getConnection();
  try {
    const [[inv]] = await conn.query(
      `SELECT t.*, s.nama_lengkap AS nama_siswa
       FROM tagihan t
       JOIN siswa s ON s.id = t.siswa_id
       WHERE t.id = ? LIMIT 1`,
      [tagihanId]
    );
    if (!inv) return res.status(404).json({ message: 'Tagihan tidak ditemukan.' });

    const sisa = Number(inv.total_tagihan) - Number(inv.total_dibayar);
    if (bayar > sisa) {
      return res.status(400).json({ message: `Nominal melebihi sisa tagihan (Rp ${sisa.toLocaleString('id-ID')}).` });
    }

    const kodeKas =
      finalMetode === 'tunai'
        ? '1-10101'
        : finalMetode === 'transfer_manual'
          ? '1-10102'
          : '1-10103';

    const akunKasId = await getAccountIdByCode(conn, inv.cabang_id, kodeKas);
    const akunPendapatanId = await getAccountIdByCode(conn, inv.cabang_id, '4-10101');
    if (!akunKasId || !akunPendapatanId) {
      return res.status(500).json({ message: 'Bagan akun default (Kas / Pendapatan) belum lengkap.' });
    }

    await conn.beginTransaction();

    const [payRes] = await conn.query(
      `INSERT INTO pembayaran (tagihan_id, metode, nominal, status, diverifikasi_oleh, dibayar_pada)
       VALUES (?, ?, ?, 'terverifikasi', ?, NOW())`,
      [tagihanId, finalMetode, bayar, req.user?.sub || null]
    );

    const newPaid = Number(inv.total_dibayar) + bayar;
    const newStatus = newPaid >= Number(inv.total_tagihan) ? 'lunas' : 'sebagian';
    await conn.query('UPDATE tagihan SET total_dibayar = ?, status = ? WHERE id = ?', [newPaid, newStatus, tagihanId]);

    // Automated Double-Entry Posting (DEBET: Kas/Bank/Gateway, KREDIT: Pendapatan Jasa Bimbel)
    const today = new Date().toISOString().slice(0, 10);
    const jrn = await postJournalEntry(conn, {
      cabangId: inv.cabang_id,
      tanggal: today,
      modulSumber: 'pembayaran_siswa',
      idSumber: payRes.insertId,
      keterangan: `Pembayaran ${inv.nomor_tagihan} — ${inv.nama_siswa} (${finalMetode})`,
      lines: [
        { akun_id: akunKasId, debet: bayar, kredit: 0, catatan: `Penerimaan ${finalMetode}` },
        { akun_id: akunPendapatanId, debet: 0, kredit: bayar, catatan: `Pendapatan tagihan ${inv.nomor_tagihan}` },
      ],
      dibuatOleh: req.user?.sub || null,
    });

    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'keuangan',
      aksi: 'BAYAR_AUTO_JURNAL',
      tipeEntitas: 'pembayaran',
      idEntitas: payRes.insertId,
      keterangan: `Pembayaran ${inv.nomor_tagihan} Rp ${bayar.toLocaleString('id-ID')} + Auto-Jurnal ${jrn.refNo}`,
      dataBaru: { tagihan_id: tagihanId, nominal: bayar, metode: finalMetode, ref_jurnal: jrn.refNo, status_tagihan: newStatus },
    });

    return res.status(201).json({
      message: `Pembayaran diterima! Status: ${newStatus.toUpperCase()} • Auto-Jurnal ${jrn.refNo} berhasil diposting.`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[FINANCE] recordPembayaran:', err);
    return res.status(500).json({ message: err.message || 'Gagal mencatat pembayaran.' });
  } finally {
    conn.release();
  }
}

// --- JURNAL UMUM ---
export async function listJurnal(req, res) {
  try {
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const jWhere = bId ? `WHERE cabang_id = ${bId}` : '';
    const baAnd = bId ? ` AND cabang_id = ${bId}` : '';

    const [entries] = await pool.query(
      `SELECT * FROM jurnal_umum ${jWhere} ORDER BY tanggal_jurnal DESC, id DESC LIMIT 100`
    );
    const [lines] = await pool.query(
      `SELECT dj.*, ba.kode_akun, ba.nama_akun
       FROM detail_jurnal dj
       JOIN bagan_akun ba ON ba.id = dj.akun_id
       ORDER BY dj.id ASC`
    );
    const linesByJurnal = {};
    for (const l of lines) {
      if (!linesByJurnal[l.jurnal_id]) linesByJurnal[l.jurnal_id] = [];
      linesByJurnal[l.jurnal_id].push(l);
    }

    const [akun] = await pool.query(
      `SELECT id, kode_akun, nama_akun, tipe_akun FROM bagan_akun WHERE is_header = 0 AND status_aktif = 1${baAnd} ORDER BY kode_akun`
    );

    return res.json({
      jurnal: entries.map((e) => ({ ...e, detail: linesByJurnal[e.id] || [] })),
      akun,
    });
  } catch (err) {
    console.error('[ACCOUNTING] listJurnal:', err);
    return res.status(500).json({ message: 'Gagal memuat jurnal umum.' });
  }
}

export async function createJurnalManual(req, res) {
  const { tanggal_jurnal, keterangan, lines } = req.body || {};
  if (!tanggal_jurnal || !keterangan || !Array.isArray(lines) || lines.length < 2) {
    return res.status(400).json({ message: 'Tanggal, keterangan, dan minimal 2 baris akun (Debet & Kredit) wajib diisi.' });
  }

  const conn = await pool.getConnection();
  try {
    const cabangId = await getCabangId(req);
    await conn.beginTransaction();
    const jrn = await postJournalEntry(conn, {
      cabangId,
      tanggal: tanggal_jurnal,
      modulSumber: 'jurnal_manual',
      idSumber: null,
      keterangan: keterangan.trim(),
      lines: lines.map((l) => ({
        akun_id: Number(l.akun_id),
        debet: Number(l.debet || 0),
        kredit: Number(l.kredit || 0),
        catatan: l.catatan || null,
      })),
      dibuatOleh: req.user?.sub || null,
    });
    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'akuntansi',
      aksi: 'JURNAL_MANUAL',
      tipeEntitas: 'jurnal_umum',
      idEntitas: jrn.jurnalId,
      keterangan: `Jurnal manual ${jrn.refNo}: ${keterangan} (Rp ${jrn.totalDebet.toLocaleString('id-ID')})`,
    });

    return res.status(201).json({ message: `Jurnal ${jrn.refNo} berhasil diposting (SEIMBANG)!` });
  } catch (err) {
    await conn.rollback();
    return res.status(400).json({ message: err.message || 'Gagal menyimpan jurnal manual.' });
  } finally {
    conn.release();
  }
}

// --- LAPORAN LABA RUGI & NERACA (SINGLE SOURCE OF TRUTH!) ---
export async function getLaporanKeuangan(req, res) {
  try {
    const tglAwal = String(req.query.tgl_awal || `${new Date().getFullYear()}-01-01`);
    const tglAkhir = String(req.query.tgl_akhir || new Date().toISOString().slice(0, 10));
    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const baAnd = bId ? ` AND ba.cabang_id = ${bId}` : '';
    const juAnd = bId ? ` AND ju.cabang_id = ${bId}` : '';

    // 1. Laba Rugi (mendukung Tanggal Awal & Tanggal Akhir — fix bug eBimbel!)
    const [lrRows] = await pool.query(
      `SELECT ba.kode_akun, ba.nama_akun, ba.tipe_akun,
              COALESCE(SUM(dj.debet), 0) AS total_debet,
              COALESCE(SUM(dj.kredit), 0) AS total_kredit
       FROM bagan_akun ba
       LEFT JOIN detail_jurnal dj ON dj.akun_id = ba.id
       LEFT JOIN jurnal_umum ju ON ju.id = dj.jurnal_id AND ju.tanggal_jurnal BETWEEN ? AND ?${juAnd}
       WHERE ba.is_header = 0 AND ba.tipe_akun IN ('pendapatan','beban')${baAnd}
       GROUP BY ba.id
       ORDER BY ba.kode_akun`,
      [tglAwal, tglAkhir]
    );

    const pendapatan = lrRows
      .filter((r) => r.tipe_akun === 'pendapatan')
      .map((r) => ({ ...r, saldo: Number(r.total_kredit) - Number(r.total_debet) }));
    const beban = lrRows
      .filter((r) => r.tipe_akun === 'beban')
      .map((r) => ({ ...r, saldo: Number(r.total_debet) - Number(r.total_kredit) }));

    const totalPendapatan = pendapatan.reduce((a, b) => a + b.saldo, 0);
    const totalBeban = beban.reduce((a, b) => a + b.saldo, 0);
    const labaBersih = totalPendapatan - totalBeban;

    // 2. Neraca (posisi s.d. Tanggal Akhir — selalu sinkron dari tabel yang sama!)
    const [nrRows] = await pool.query(
      `SELECT ba.kode_akun, ba.nama_akun, ba.tipe_akun, ba.saldo_normal,
              COALESCE(SUM(dj.debet), 0) AS total_debet,
              COALESCE(SUM(dj.kredit), 0) AS total_kredit
       FROM bagan_akun ba
       LEFT JOIN detail_jurnal dj ON dj.akun_id = ba.id
       LEFT JOIN jurnal_umum ju ON ju.id = dj.jurnal_id AND ju.tanggal_jurnal <= ?${juAnd}
       WHERE ba.is_header = 0 AND ba.tipe_akun IN ('aset','kewajiban','modal')${baAnd}
       GROUP BY ba.id
       ORDER BY ba.kode_akun`,
      [tglAkhir]
    );

    const calcBalance = (r) =>
      r.saldo_normal === 'debet'
        ? Number(r.total_debet) - Number(r.total_kredit)
        : Number(r.total_kredit) - Number(r.total_debet);

    const aset = nrRows.filter((r) => r.tipe_akun === 'aset').map((r) => ({ ...r, saldo: calcBalance(r) }));
    const kewajiban = nrRows.filter((r) => r.tipe_akun === 'kewajiban').map((r) => ({ ...r, saldo: calcBalance(r) }));
    const modal = nrRows.filter((r) => r.tipe_akun === 'modal').map((r) => ({ ...r, saldo: calcBalance(r) }));

    const totalAset = aset.reduce((a, b) => a + b.saldo, 0);
    const totalKewajiban = kewajiban.reduce((a, b) => a + b.saldo, 0);
    const totalModal = modal.reduce((a, b) => a + b.saldo, 0);

    // Laba ditahan / berjalan kumulatif s.d. tglAkhir untuk balance sheet
    const [[cumLr]] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN ba.tipe_akun = 'pendapatan' THEN dj.kredit - dj.debet ELSE 0 END), 0) AS tot_pend,
         COALESCE(SUM(CASE WHEN ba.tipe_akun = 'beban' THEN dj.debet - dj.kredit ELSE 0 END), 0) AS tot_beb
       FROM detail_jurnal dj
       JOIN jurnal_umum ju ON ju.id = dj.jurnal_id AND ju.tanggal_jurnal <= ?${juAnd}
       JOIN bagan_akun ba ON ba.id = dj.akun_id`,
      [tglAkhir]
    );
    const labaBerjalan = Number(cumLr?.tot_pend ?? 0) - Number(cumLr?.tot_beb ?? 0);
    const totalPasiva = totalKewajiban + totalModal + labaBerjalan;

    return res.json({
      periode: { tglAwal, tglAkhir },
      labaRugi: { pendapatan, beban, totalPendapatan, totalBeban, labaBersih },
      neraca: {
        aset,
        kewajiban,
        modal,
        labaBerjalan,
        totalAset,
        totalKewajiban,
        totalModal,
        totalPasiva,
        isBalanced: Math.abs(totalAset - totalPasiva) < 0.01,
      },
    });
  } catch (err) {
    console.error('[ACCOUNTING] getLaporanKeuangan:', err);
    return res.status(500).json({ message: 'Gagal menyusun laporan keuangan.' });
  }
}

// --- BUKU BESAR (General Ledger per akun dengan saldo berjalan) ---
export async function getBukuBesar(req, res) {
  try {
    const akunId = Number(req.query.akun_id || 0);
    const tglAwal = String(req.query.tgl_awal || `${new Date().getFullYear()}-01-01`);
    const tglAkhir = String(req.query.tgl_akhir || new Date().toISOString().slice(0, 10));

    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const baAnd = bId ? ` AND cabang_id = ${bId}` : '';
    const [akunList] = await pool.query(
      `SELECT id, kode_akun, nama_akun, saldo_normal FROM bagan_akun WHERE is_header = 0 AND status_aktif = 1${baAnd} ORDER BY kode_akun`
    );

    const targetAkun = akunId ? akunList.find((a) => a.id === akunId) : akunList[0];
    if (!targetAkun) return res.json({ akunList, selected: null, rows: [] });

    const [mutasi] = await pool.query(
      `SELECT ju.tanggal_jurnal, ju.nomor_referensi, ju.keterangan, dj.debet, dj.kredit
       FROM detail_jurnal dj
       JOIN jurnal_umum ju ON ju.id = dj.jurnal_id
       WHERE dj.akun_id = ? AND ju.tanggal_jurnal BETWEEN ? AND ?
       ORDER BY ju.tanggal_jurnal ASC, ju.id ASC, dj.id ASC`,
      [targetAkun.id, tglAwal, tglAkhir]
    );

    let saldo = 0;
    const rows = mutasi.map((m) => {
      const d = Number(m.debet || 0);
      const k = Number(m.kredit || 0);
      saldo += targetAkun.saldo_normal === 'debet' ? d - k : k - d;
      return { ...m, debet: d, kredit: k, saldo_berjalan: saldo };
    });

    return res.json({ akunList, selected: targetAkun, rows, saldoAkhir: saldo });
  } catch (err) {
    console.error('[ACCOUNTING] getBukuBesar:', err);
    return res.status(500).json({ message: 'Gagal memuat buku besar.' });
  }
}

// --- ARUS KAS & BANK ---
export async function getArusKas(req, res) {
  try {
    const tglAwal = String(req.query.tgl_awal || `${new Date().getFullYear()}-01-01`);
    const tglAkhir = String(req.query.tgl_akhir || new Date().toISOString().slice(0, 10));

    const bId = req.activeBranchId ? Number(req.activeBranchId) : null;
    const juAnd = bId ? ` AND ju.cabang_id = ${bId}` : '';
    const [rows] = await pool.query(
      `SELECT ju.tanggal_jurnal, ju.nomor_referensi, ju.keterangan,
              ba.kode_akun, ba.nama_akun, dj.debet AS kas_masuk, dj.kredit AS kas_keluar
       FROM detail_jurnal dj
       JOIN jurnal_umum ju ON ju.id = dj.jurnal_id
       JOIN bagan_akun ba ON ba.id = dj.akun_id
       WHERE ba.kode_akun LIKE '1-101%' AND ju.tanggal_jurnal BETWEEN ? AND ?${juAnd}
       ORDER BY ju.tanggal_jurnal ASC, ju.id ASC`,
      [tglAwal, tglAkhir]
    );

    const totalMasuk = rows.reduce((a, b) => a + Number(b.kas_masuk || 0), 0);
    const totalKeluar = rows.reduce((a, b) => a + Number(b.kas_keluar || 0), 0);
    return res.json({
      rows: rows.map((r) => ({ ...r, kas_masuk: Number(r.kas_masuk || 0), kas_keluar: Number(r.kas_keluar || 0) })),
      totalMasuk,
      totalKeluar,
      arusKasBersih: totalMasuk - totalKeluar,
    });
  } catch (err) {
    console.error('[ACCOUNTING] getArusKas:', err);
    return res.status(500).json({ message: 'Gagal memuat arus kas.' });
  }
}
