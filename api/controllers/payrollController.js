import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

/**
 * Hitung rekap payroll otomatis dari sesi_kelas.tutor_aktual_id
 * sehingga pengalihan honor Substitute Tutor otomatis masuk ke slip yang benar!
 * Sekaligus menentukan akun beban yang tepat (Tetap vs Tidak Tetap — fix bug eBimbel!).
 */
export async function getPayrollSummary(req, res) {
  try {
    const bulan = String(req.query.bulan || new Date().toISOString().slice(0, 7)); // YYYY-MM
    const bAnd = req.activeBranchId ? ` AND t.cabang_id = ${Number(req.activeBranchId)}` : '';
    const [rows] = await pool.query(
      `SELECT t.id, t.nip, t.nama_lengkap, t.status_kepegawaian, t.tarif_per_sesi,
              COUNT(sk.id) AS jumlah_sesi,
              COALESCE(SUM(sk.nominal_honor), 0) AS total_honor,
              SUM(CASE WHEN sk.tutor_utama_id != sk.tutor_aktual_id THEN 1 ELSE 0 END) AS sesi_pengganti_diambil
       FROM tutor t
       LEFT JOIN sesi_kelas sk
         ON sk.tutor_aktual_id = t.id
        AND sk.status != 'dibatalkan'
        AND DATE_FORMAT(sk.waktu_mulai, '%Y-%m') = ?
       WHERE t.status_aktif = 1${bAnd}
       GROUP BY t.id
       ORDER BY t.nama_lengkap`,
      [bulan]
    );

    const payroll = rows.map((r) => ({
      ...r,
      jumlah_sesi: Number(r.jumlah_sesi || 0),
      total_honor: Number(r.total_honor || 0),
      sesi_pengganti_diambil: Number(r.sesi_pengganti_diambil || 0),
      kode_akun_beban: r.status_kepegawaian === 'tetap' ? '5-10101' : '5-10102',
      nama_akun_beban:
        r.status_kepegawaian === 'tetap'
          ? 'Beban Gaji Karyawan Tetap'
          : 'Beban Honor Tutor Tidak Tetap',
    }));

    return res.json({ bulan, payroll });
  } catch (err) {
    console.error('[PAYROLL] getPayrollSummary:', err);
    return res.status(500).json({ message: 'Gagal menghitung rekap payroll.' });
  }
}

/**
 * Bayar gaji tutor + Auto-Jurnal Double-Entry dengan pemisahan akun otomatis!
 * DEBET: 5-10101 (Tetap) atau 5-10102 (Tidak Tetap)
 * KREDIT: 1-10101 (Kas Tunai) atau 1-10102 (Bank BCA)
 */
export async function payTutorPayroll(req, res) {
  const tutorId = Number(req.params.tutorId);
  const { bulan, nominal, metode } = req.body || {};
  const amount = Number(nominal || 0);
  if (Number.isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Nominal pembayaran gaji harus lebih dari 0.' });
  }

  const conn = await pool.getConnection();
  try {
    const [[tutor]] = await conn.query('SELECT * FROM tutor WHERE id = ? LIMIT 1', [tutorId]);
    if (!tutor) return res.status(404).json({ message: 'Tutor tidak ditemukan.' });

    const kodeBeban = tutor.status_kepegawaian === 'tetap' ? '5-10101' : '5-10102';
    const kodeKas = metode === 'tunai' ? '1-10101' : '1-10102';

    const [[akunBeban]] = await conn.query('SELECT id, nama_akun FROM bagan_akun WHERE kode_akun = ? LIMIT 1', [kodeBeban]);
    const [[akunKas]] = await conn.query('SELECT id, nama_akun FROM bagan_akun WHERE kode_akun = ? LIMIT 1', [kodeKas]);

    if (!akunBeban || !akunKas) {
      return res.status(500).json({ message: 'Bagan akun beban gaji / kas belum lengkap.' });
    }

    await conn.beginTransaction();
    const refNo = `PAY-${Date.now().toString().slice(-8)}-${Math.floor(10 + Math.random() * 89)}`;
    const today = new Date().toISOString().slice(0, 10);
    const ket = `Pembayaran honor ${bulan || today.slice(0, 7)} — ${tutor.nama_lengkap} (${tutor.status_kepegawaian})`;

    const [je] = await conn.query(
      `INSERT INTO jurnal_umum
         (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, id_sumber, keterangan, total_debet, total_kredit, dibuat_oleh)
       VALUES (?, ?, ?, 'payroll_tutor', ?, ?, ?, ?, ?)`,
      [tutor.cabang_id, refNo, today, String(tutorId), ket, amount, amount, req.user?.sub || null]
    );

    // DEBET Beban Gaji/Honor (BUKAN terbalik seperti eBimbel!)
    await conn.query(
      'INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES (?, ?, ?, 0, ?)',
      [je.insertId, akunBeban.id, amount, akunBeban.nama_akun]
    );
    // KREDIT Kas/Bank
    await conn.query(
      'INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES (?, ?, 0, ?, ?)',
      [je.insertId, akunKas.id, amount, akunKas.nama_akun]
    );

    await conn.commit();

    await recordAuditLog({
      req,
      modul: 'payroll',
      aksi: 'BAYAR_HONOR_AUTO_JURNAL',
      tipeEntitas: 'tutor',
      idEntitas: tutorId,
      keterangan: `${ket} Rp ${amount.toLocaleString('id-ID')} • Jurnal ${refNo} (D:${kodeBeban} / K:${kodeKas})`,
      dataBaru: { nominal: amount, refNo, kodeBeban, kodeKas },
    });

    return res.status(201).json({
      message: `Honor ${tutor.nama_lengkap} dibayarkan! Auto-Jurnal ${refNo} (Debet ${kodeBeban} / Kredit ${kodeKas}) berhasil.`,
    });
  } catch (err) {
    await conn.rollback();
    console.error('[PAYROLL] payTutorPayroll:', err);
    return res.status(500).json({ message: 'Gagal memproses pembayaran payroll.' });
  } finally {
    conn.release();
  }
}

/**
 * Front-Desk Kiosk Check-in (kode akses wali 6 digit, privasi layar publik!)
 * Tidak mengembalikan nomor HP, email, maupun tagihan siswa.
 */
export async function kioskCheckin(req, res) {
  const code = String(req.body?.kode_akses || '').trim();
  if (!/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Masukkan 6 digit kode check-in siswa.' });
  }

  try {
    const [[siswa]] = await pool.query(
      "SELECT id, nama_lengkap FROM siswa WHERE kode_akses_wali = ? AND status = 'aktif' LIMIT 1",
      [code]
    );
    if (!siswa) {
      return res.status(404).json({ message: 'Kode tidak ditemukan atau siswa sedang tidak aktif.' });
    }

    const firstName = siswa.nama_lengkap.split(' ')[0];
    const [[sesi]] = await pool.query(
      `SELECT sk.id, sk.waktu_mulai, m.nama AS nama_mapel, ta.nama_lengkap AS nama_tutor
       FROM sesi_kelas sk
       JOIN mata_pelajaran m ON m.id = sk.mapel_id
       JOIN tutor ta ON ta.id = sk.tutor_aktual_id
       WHERE sk.siswa_id = ? AND DATE(sk.waktu_mulai) = CURDATE() AND sk.status IN ('terjadwal','berlangsung')
       ORDER BY sk.waktu_mulai ASC LIMIT 1`,
      [siswa.id]
    );

    if (sesi) {
      await pool.query("UPDATE sesi_kelas SET status = 'berlangsung' WHERE id = ?", [sesi.id]);
    }

    await recordAuditLog({
      req,
      modul: 'presensi_kiosk',
      aksi: 'CHECK_IN',
      tipeEntitas: 'siswa',
      idEntitas: siswa.id,
      keterangan: `Check-in kiosk mandiri: ${firstName}${sesi ? ` (sesi #${sesi.id})` : ' (tanpa jadwal hari ini)'}`,
    });

    return res.json({
      namaDepan: firstName,
      jamMasuk: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false }),
      sesi: sesi
        ? {
            mapel: sesi.nama_mapel,
            tutor: sesi.nama_tutor,
          }
        : null,
      message: sesi
        ? `Selamat datang, ${firstName}! Kehadiran kelas ${sesi.nama_mapel} tercatat.`
        : `Halo ${firstName}, check-in tercatat (belum ada sesi terjadwal hari ini).`,
    });
  } catch (err) {
    console.error('[KIOSK] checkin:', err);
    return res.status(500).json({ message: 'Terjadi kesalahan saat check-in.' });
  }
}
