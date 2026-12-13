import { pool } from '../database.js';

const KEY_API = 'landing_integration_api_key';
const KEY_BASE_URL = 'landing_api_base_url';

async function getGlobalCabangId() {
  const [[row]] = await pool.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
  return row?.id ?? 1;
}

/**
 * Ambil konfigurasi integrasi Company Profile / Landing Page secara live
 * dari tabel pengaturan_aplikasi, fallback ke variabel environment (.env).
 */
export async function getLandingIntegrationConfig(req = null) {
  const [rows] = await pool.query(
    'SELECT kunci, nilai FROM pengaturan_aplikasi WHERE kunci IN (?, ?) ORDER BY cabang_id ASC',
    [KEY_API, KEY_BASE_URL]
  );

  const map = {};
  for (const r of rows) {
    if (r.nilai !== null && r.nilai !== undefined && String(r.nilai).trim() !== '') {
      map[r.kunci] = String(r.nilai).trim();
    }
  }

  const apiKey =
    map[KEY_API] || String(process.env.LANDING_INTEGRATION_API_KEY || '').trim();
  const landingBaseUrl = (
    map[KEY_BASE_URL] ||
    String(process.env.LANDING_API_BASE_URL || 'http://localhost:5003').trim()
  ).replace(/\/+$/, '');

  const port = Number(process.env.PORT || 5001);
  let baseSelfUrl = `http://localhost:${port}`;
  if (req) {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
    const host = String(req.headers['x-forwarded-host'] || req.get?.('host') || '').split(',')[0].trim();
    if (host) baseSelfUrl = `${proto}://${host}`;
  }
  const webhookEndpoint = `${baseSelfUrl}/api/integration/landing-payments`;
  const catalogEndpoint = `${baseSelfUrl}/api/public/landing-config`;

  return {
    apiKey,
    landingBaseUrl,
    webhookEndpoint,
    catalogEndpoint,
    source: {
      apiKey: map[KEY_API] ? 'database' : 'env',
      landingBaseUrl: map[KEY_BASE_URL] ? 'database' : 'env',
    },
  };
}

export async function saveLandingIntegrationConfig({ apiKey, landingBaseUrl }) {
  const cabangId = await getGlobalCabangId();
  const cleanKey = String(apiKey ?? '').trim();
  const cleanUrl = String(landingBaseUrl ?? '').trim().replace(/\/+$/, '');

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `INSERT INTO pengaturan_aplikasi (cabang_id, kunci, nilai)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
      [cabangId, KEY_API, cleanKey]
    );
    await conn.query(
      `INSERT INTO pengaturan_aplikasi (cabang_id, kunci, nilai)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
      [cabangId, KEY_BASE_URL, cleanUrl || 'http://localhost:5003']
    );
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getLandingIntegrationConfig();
}
