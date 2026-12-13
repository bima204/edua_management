import { pool } from '../database.js';

function detectOS(userAgent = '') {
  if (/windows/i.test(userAgent)) return 'Windows';
  if (/macintosh|mac os x/i.test(userAgent)) return 'macOS';
  if (/android/i.test(userAgent)) return 'Android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'iOS';
  if (/linux/i.test(userAgent)) return 'Linux';
  return 'Lainnya';
}

export async function recordAuditLog({
  req,
  penggunaId = null,
  cabangId = null,
  modul,
  aksi,
  tipeEntitas = null,
  idEntitas = null,
  keterangan = '',
  dataLama = null,
  dataBaru = null,
}) {
  try {
    const userAgent = req?.headers?.['user-agent'] || '';
    const ip =
      (req?.headers?.['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
      req?.socket?.remoteAddress ||
      null;

    await pool.query(
      `INSERT INTO log_audit
        (pengguna_id, cabang_id, modul, aksi, tipe_entitas, id_entitas, keterangan,
         data_lama_json, data_baru_json, alamat_ip, browser, sistem_operasi)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        penggunaId ?? req?.user?.sub ?? null,
        cabangId ?? req?.user?.cabangId ?? null,
        modul,
        aksi,
        tipeEntitas,
        idEntitas ? String(idEntitas) : null,
        keterangan,
        dataLama ? JSON.stringify(dataLama) : null,
        dataBaru ? JSON.stringify(dataBaru) : null,
        ip,
        userAgent.slice(0, 250),
        detectOS(userAgent),
      ]
    );
  } catch (err) {
    // Audit log tidak boleh menggagalkan transaksi bisnis utama, cukup catat di console
    console.error('[AUDIT] gagal mencatat log:', err.message);
  }
}
