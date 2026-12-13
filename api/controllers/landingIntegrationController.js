import { pool } from '../database.js';
import {
  getLandingIntegrationConfig,
  saveLandingIntegrationConfig,
} from '../services/landingIntegrationConfig.js';
import { recordAuditLog } from '../services/auditLogger.js';

function toMysqlDateTime(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function normalizeStatus(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (['paid', 'settlement', 'capture', 'lunas', 'success'].includes(s)) return 'paid';
  if (['expired', 'expire', 'kadaluarsa'].includes(s)) return 'expired';
  if (['failed', 'deny', 'cancel', 'gagal', 'batal'].includes(s)) return 'failed';
  if (['refund', 'refunded'].includes(s)) return 'refunded';
  return 'pending';
}

function normalizePaymentPayload(body = {}) {
  const orderId = String(body.order_id ?? body.referensi ?? '').trim();
  const namaPembayar = String(body.nama_pembayar ?? body.nama_lengkap ?? body.customer_name ?? '').trim();
  const nominalRaw = body.nominal ?? body.gross_amount ?? body.amount;
  const nominal = nominalRaw !== undefined && nominalRaw !== null && nominalRaw !== '' ? Number(nominalRaw) : NaN;

  return {
    order_id: orderId,
    cabang_id: body.cabang_id ? Number(body.cabang_id) : null,
    nama_pembayar: namaPembayar,
    email: body.email ? String(body.email).trim() : null,
    telepon: body.telepon ? String(body.telepon).trim() : null,
    nama_paket: body.nama_paket ?? body.item_name ?? null,
    nominal,
    metode_pembayaran: body.metode_pembayaran ?? body.payment_type ?? null,
    status: normalizeStatus(body.status ?? body.transaction_status),
    provider: String(body.provider || 'midtrans').trim().toLowerCase().slice(0, 40),
    paid_at: toMysqlDateTime(body.paid_at ?? body.settlement_time),
    raw_payload: JSON.stringify(body),
  };
}

async function upsertOnlinePayment(db, data) {
  const [result] = await db.query(
    `INSERT INTO pembayaran_online (
       order_id, cabang_id, nama_pembayar, email, telepon, nama_paket,
       nominal, metode_pembayaran, status, provider, paid_at, raw_payload
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id = LAST_INSERT_ID(id),
       cabang_id = COALESCE(VALUES(cabang_id), cabang_id),
       nama_pembayar = VALUES(nama_pembayar),
       email = VALUES(email),
       telepon = VALUES(telepon),
       nama_paket = VALUES(nama_paket),
       nominal = VALUES(nominal),
       metode_pembayaran = VALUES(metode_pembayaran),
       status = VALUES(status),
       provider = VALUES(provider),
       paid_at = COALESCE(VALUES(paid_at), paid_at),
       raw_payload = VALUES(raw_payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      data.order_id,
      data.cabang_id,
      data.nama_pembayar,
      data.email,
      data.telepon,
      data.nama_paket,
      data.nominal,
      data.metode_pembayaran,
      data.status,
      data.provider,
      data.paid_at,
      data.raw_payload,
    ]
  );
  return result.insertId;
}

/**
 * Webhook Push dari Company Profile / Landing Page (Payment Gateway):
 * POST /api/integration/landing-payments
 */
export async function receiveLandingPaymentPush(req, res) {
  const data = normalizePaymentPayload(req.body);
  if (!data.order_id || !data.nama_pembayar || !Number.isFinite(data.nominal) || data.nominal < 0) {
    return res.status(400).json({
      success: false,
      message: 'Field wajib: order_id, nama_pembayar, dan nominal (angka).',
    });
  }

  try {
    const id = await upsertOnlinePayment(pool, data);
    return res.status(200).json({
      success: true,
      id,
      status: data.status,
      message: 'Transaksi pembayaran berhasil disimpan',
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] push error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan transaksi pembayaran.',
    });
  }
}

/**
 * List transaksi pembayaran online untuk admin Management:
 * GET /api/admin/landing-payments?status=&q=
 */
export async function listAdminLandingPayments(req, res) {
  try {
    const status = String(req.query.status || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim();
    const clauses = [];
    const params = [];

    if (status && ['pending', 'paid', 'expired', 'failed', 'refunded'].includes(status)) {
      clauses.push('status = ?');
      params.push(status);
    }
    if (q) {
      clauses.push('(order_id LIKE ? OR nama_pembayar LIKE ? OR email LIKE ? OR nama_paket LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [payments] = await pool.query(
      `SELECT id, order_id, cabang_id, nama_pembayar, email, telepon, nama_paket,
              nominal, metode_pembayaran, status, provider, paid_at, created_at, updated_at
       FROM pembayaran_online
       ${where}
       ORDER BY COALESCE(paid_at, created_at) DESC, id DESC
       LIMIT 300`,
      params
    );

    const [[summary]] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'paid' THEN nominal ELSE 0 END), 0) AS total_lunas,
         COALESCE(SUM(CASE WHEN status = 'pending' THEN nominal ELSE 0 END), 0) AS total_pending,
         SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS count_lunas,
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS count_pending
       FROM pembayaran_online`
    );

    return res.json({
      success: true,
      payments,
      summary: {
        totalLunas: Number(summary?.total_lunas || 0),
        totalPending: Number(summary?.total_pending || 0),
        countLunas: Number(summary?.count_lunas || 0),
        countPending: Number(summary?.count_pending || 0),
      },
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] list error:', err);
    return res.status(500).json({ message: 'Gagal memuat transaksi pembayaran online.' });
  }
}

export async function getAdminLandingIntegrationConfig(req, res) {
  try {
    const config = await getLandingIntegrationConfig(req);
    return res.json(config);
  } catch (err) {
    console.error('[LANDING_INTEGRATION] get config error:', err);
    return res.status(500).json({ message: 'Gagal memuat konfigurasi Company Profile.' });
  }
}

export async function updateAdminLandingIntegrationConfig(req, res) {
  const { apiKey, landingBaseUrl } = req.body || {};
  const cleanKey = String(apiKey ?? '').trim();
  const cleanUrl = String(landingBaseUrl ?? '').trim();

  if (!cleanKey) {
    return res.status(400).json({ message: 'API Key Company Profile wajib diisi.' });
  }
  if (!cleanUrl || !/^https?:\/\/.+/i.test(cleanUrl)) {
    return res.status(400).json({ message: 'Base URL Company Profile harus diawali http:// atau https://.' });
  }

  try {
    const config = await saveLandingIntegrationConfig({ apiKey: cleanKey, landingBaseUrl: cleanUrl });
    await recordAuditLog({
      req,
      modul: 'integrasi_landing',
      aksi: 'UBAH_KONFIG',
      tipeEntitas: 'pengaturan_aplikasi',
      keterangan: `Memperbarui konfigurasi API Company Profile (${config.landingBaseUrl})`,
    });
    return res.json({
      success: true,
      ...config,
      message: 'Konfigurasi koneksi Company Profile berhasil disimpan dan langsung aktif.',
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] update config error:', err);
    return res.status(500).json({ message: 'Gagal menyimpan konfigurasi Company Profile.' });
  }
}

/**
 * Pull sync cadangan pembayaran dari Company Profile:
 * POST /api/admin/landing-payments/sync
 */
export async function syncAdminLandingPayments(_req, res) {
  const { landingBaseUrl: baseUrl, apiKey } = await getLandingIntegrationConfig();
  if (!apiKey) {
    return res.status(500).json({ success: false, message: 'API Key Company Profile belum dikonfigurasi.' });
  }

  try {
    const response = await fetch(`${baseUrl}/api/integration/payments`, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return res.status(502).json({
        success: false,
        message: `Gagal mengambil data pembayaran dari Company Profile (HTTP ${response.status}).`,
        detail: text.slice(0, 300),
      });
    }

    const payload = await response.json();
    const items = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.payments)
        ? payload.payments
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

    const conn = await pool.getConnection();
    let synced = 0;
    let skipped = 0;
    try {
      await conn.beginTransaction();
      for (const raw of items) {
        const data = normalizePaymentPayload(raw);
        if (!data.order_id || !data.nama_pembayar || !Number.isFinite(data.nominal)) {
          skipped += 1;
          continue;
        }
        await upsertOnlinePayment(conn, data);
        synced += 1;
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return res.json({
      success: true,
      synced,
      skipped,
      totalReceived: items.length,
      message: `Sinkronisasi selesai: ${synced} transaksi disimpan${skipped ? `, ${skipped} dilewati` : ''}.`,
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] sync error:', err);
    return res.status(502).json({
      success: false,
      message: `Tidak dapat terhubung ke Company Profile (${baseUrl}).`,
    });
  }
}
