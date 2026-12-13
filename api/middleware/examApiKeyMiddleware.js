import crypto from 'crypto';
import { getExamIntegrationConfig } from '../services/examIntegrationConfig.js';

/**
 * Middleware validasi header X-API-Key untuk integrasi server-to-server EduA Exam.
 * Membaca API key aktif secara live dari database (pengaturan_aplikasi),
 * dengan fallback ke `process.env.EXAM_INTEGRATION_API_KEY`.
 */
export async function verifyExamApiKey(req, res, next) {
  try {
    const { apiKey: expected } = await getExamIntegrationConfig();
    const provided = String(req.headers['x-api-key'] || '').trim();

    if (!expected || !provided) {
      return res.status(401).json({ message: 'Invalid API key' });
    }

    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ message: 'Invalid API key' });
    }

    return next();
  } catch (err) {
    console.error('[EXAM_API_KEY] middleware error:', err);
    return res.status(500).json({ message: 'Gagal memvalidasi API key.' });
  }
}
