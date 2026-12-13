import { pool } from '../database.js';
import {
  getExamIntegrationConfig,
  saveExamIntegrationConfig,
} from '../services/examIntegrationConfig.js';
import { recordAuditLog } from '../services/auditLogger.js';

function toMysqlDateTime(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function normalizePayload(body = {}) {
  const skorMentah = body.skor_mentah && typeof body.skor_mentah === 'object' ? body.skor_mentah : {};
  const externalSessionIdRaw = body.sesi_id ?? body.external_session_id;
  const externalSessionId =
    externalSessionIdRaw !== undefined && externalSessionIdRaw !== null && externalSessionIdRaw !== ''
      ? Number(externalSessionIdRaw)
      : null;

  return {
    external_session_id: Number.isFinite(externalSessionId) ? externalSessionId : null,
    session_name: body.nama_sesi ?? body.session_name ?? null,
    nomor_induk: body.nomor_induk !== undefined && body.nomor_induk !== null ? String(body.nomor_induk).trim() : '',
    nama_lengkap: body.nama_lengkap !== undefined && body.nama_lengkap !== null ? String(body.nama_lengkap).trim() : '',
    email: body.email ? String(body.email).trim() : null,
    raw_listening: Number(skorMentah.listening ?? body.raw_listening ?? 0) || 0,
    raw_structure: Number(skorMentah.structure ?? body.raw_structure ?? 0) || 0,
    raw_reading: Number(skorMentah.reading ?? body.raw_reading ?? 0) || 0,
    skala_listening: Number(body.skala_listening ?? 0) || 0,
    skala_structure: Number(body.skala_structure ?? 0) || 0,
    skala_reading: Number(body.skala_reading ?? 0) || 0,
    total_skor_toefl:
      body.total_skor_toefl !== undefined && body.total_skor_toefl !== null && body.total_skor_toefl !== ''
        ? Number(body.total_skor_toefl)
        : NaN,
    level_cefr: body.level_cefr ? String(body.level_cefr).trim() : null,
    submitted_at: toMysqlDateTime(body.submitted_at),
  };
}

async function upsertExamResult(db, data) {
  const [result] = await db.query(
    `INSERT INTO exam_results (
       external_session_id,
       session_name,
       nomor_induk,
       nama_lengkap,
       email,
       raw_listening,
       raw_structure,
       raw_reading,
       skala_listening,
       skala_structure,
       skala_reading,
       total_skor_toefl,
       level_cefr,
       submitted_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id = LAST_INSERT_ID(id),
       session_name = VALUES(session_name),
       nama_lengkap = VALUES(nama_lengkap),
       email = VALUES(email),
       raw_listening = VALUES(raw_listening),
       raw_structure = VALUES(raw_structure),
       raw_reading = VALUES(raw_reading),
       skala_listening = VALUES(skala_listening),
       skala_structure = VALUES(skala_structure),
       skala_reading = VALUES(skala_reading),
       total_skor_toefl = VALUES(total_skor_toefl),
       level_cefr = VALUES(level_cefr),
       submitted_at = VALUES(submitted_at),
       updated_at = CURRENT_TIMESTAMP`,
    [
      data.external_session_id,
      data.session_name,
      data.nomor_induk,
      data.nama_lengkap,
      data.email,
      data.raw_listening,
      data.raw_structure,
      data.raw_reading,
      data.skala_listening,
      data.skala_structure,
      data.skala_reading,
      data.total_skor_toefl,
      data.level_cefr,
      data.submitted_at,
    ]
  );

  return result.insertId;
}

/**
 * Webhook Push dari EduA Exam:
 * POST /api/integration/exam-results
 * Dilindungi middleware X-API-Key.
 */
export async function receiveExamResultPush(req, res) {
  const data = normalizePayload(req.body);

  if (!data.nomor_induk || !data.nama_lengkap || !Number.isFinite(data.total_skor_toefl)) {
    return res.status(400).json({
      success: false,
      message: 'Field wajib: nomor_induk, nama_lengkap, dan total_skor_toefl (angka).',
    });
  }

  try {
    const id = await upsertExamResult(pool, data);
    return res.status(200).json({
      success: true,
      id,
      message: 'Hasil ujian berhasil disimpan',
    });
  } catch (err) {
    console.error('[EXAM_INTEGRATION] push error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan hasil ujian.',
    });
  }
}

/**
 * List hasil ujian untuk frontend admin Management (dilindungi JWT admin yang ada):
 * GET /api/admin/exam-results?sesi_id=&q=
 */
export async function listAdminExamResults(req, res) {
  try {
    const sesiIdRaw = String(req.query.sesi_id || '').trim();
    const q = String(req.query.q || '').trim();
    const clauses = [];
    const params = [];

    if (sesiIdRaw !== '') {
      const sesiId = Number(sesiIdRaw);
      if (Number.isInteger(sesiId)) {
        clauses.push('external_session_id = ?');
        params.push(sesiId);
      }
    }

    if (q) {
      clauses.push('(nama_lengkap LIKE ? OR nomor_induk LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [results] = await pool.query(
      `SELECT id, external_session_id, session_name, nomor_induk, nama_lengkap, email,
              raw_listening, raw_structure, raw_reading,
              skala_listening, skala_structure, skala_reading,
              total_skor_toefl, level_cefr, submitted_at, created_at, updated_at
       FROM exam_results
       ${where}
       ORDER BY COALESCE(submitted_at, created_at) DESC, id DESC
       LIMIT 300`,
      params
    );

    const [sessions] = await pool.query(
      `SELECT DISTINCT external_session_id AS sesi_id, session_name AS nama_sesi
       FROM exam_results
       WHERE external_session_id IS NOT NULL
       ORDER BY external_session_id DESC`
    );

    return res.json({
      success: true,
      results,
      sessions,
    });
  } catch (err) {
    console.error('[EXAM_INTEGRATION] list error:', err);
    return res.status(500).json({ message: 'Gagal memuat hasil ujian EduA Exam.' });
  }
}

/**
 * Ambil konfigurasi integrasi EduA Exam untuk panel admin:
 * GET /api/admin/exam-integration/config
 */
export async function getAdminExamIntegrationConfig(req, res) {
  try {
    const config = await getExamIntegrationConfig(req);
    return res.json(config);
  } catch (err) {
    console.error('[EXAM_INTEGRATION] get config error:', err);
    return res.status(500).json({ message: 'Gagal memuat konfigurasi integrasi EduA Exam.' });
  }
}

/**
 * Simpan konfigurasi integrasi EduA Exam secara persisten (tanpa restart):
 * POST /api/admin/exam-integration/config
 */
export async function updateAdminExamIntegrationConfig(req, res) {
  const { apiKey, examBaseUrl } = req.body || {};
  const cleanKey = String(apiKey ?? '').trim();
  const cleanUrl = String(examBaseUrl ?? '').trim();

  if (!cleanKey) {
    return res.status(400).json({ message: 'API Key EduA Exam wajib diisi.' });
  }
  if (!cleanUrl || !/^https?:\/\/.+/i.test(cleanUrl)) {
    return res.status(400).json({ message: 'Base URL EduA Exam harus diawali http:// atau https://.' });
  }

  try {
    const config = await saveExamIntegrationConfig({
      apiKey: cleanKey,
      examBaseUrl: cleanUrl,
    });

    await recordAuditLog({
      req,
      modul: 'integrasi_exam',
      aksi: 'UBAH_KONFIG',
      tipeEntitas: 'pengaturan_aplikasi',
      keterangan: `Memperbarui konfigurasi API EduA Exam (${config.examBaseUrl})`,
    });

    return res.json({
      success: true,
      ...config,
      message: 'Konfigurasi koneksi EduA Exam berhasil disimpan dan langsung aktif.',
    });
  } catch (err) {
    console.error('[EXAM_INTEGRATION] update config error:', err);
    return res.status(500).json({ message: 'Gagal menyimpan konfigurasi integrasi EduA Exam.' });
  }
}

/**
 * Pull sync cadangan dari EduA Exam:
 * POST /api/admin/exam-results/sync
 */
export async function syncAdminExamResults(_req, res) {
  const { examBaseUrl: baseUrl, apiKey } = await getExamIntegrationConfig();

  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: 'API Key EduA Exam belum dikonfigurasi.',
    });
  }

  try {
    const response = await fetch(`${baseUrl}/api/integration/results`, {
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
        message: `Gagal mengambil data dari EduA Exam (HTTP ${response.status}).`,
        detail: text.slice(0, 300),
      });
    }

    const payload = await response.json();
    const items = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.results)
        ? payload.results
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

    const conn = await pool.getConnection();
    let synced = 0;
    let skipped = 0;
    try {
      await conn.beginTransaction();
      for (const raw of items) {
        const data = normalizePayload(raw);
        if (!data.nomor_induk || !data.nama_lengkap || !Number.isFinite(data.total_skor_toefl)) {
          skipped += 1;
          continue;
        }
        await upsertExamResult(conn, data);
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
      message: `Sinkronisasi selesai: ${synced} hasil ujian disimpan${skipped ? `, ${skipped} dilewati` : ''}.`,
    });
  } catch (err) {
    console.error('[EXAM_INTEGRATION] sync error:', err);
    return res.status(502).json({
      success: false,
      message: `Tidak dapat terhubung ke EduA Exam (${baseUrl}).`,
    });
  }
}
