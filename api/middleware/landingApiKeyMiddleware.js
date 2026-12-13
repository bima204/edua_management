import crypto from 'crypto';
import { getLandingIntegrationConfig } from '../services/landingIntegrationConfig.js';

/**
 * Middleware validasi header X-API-Key untuk integrasi pembayaran Company Profile / Landing Page.
 */
export async function verifyLandingApiKey(req, res, next) {
  try {
    const { apiKey: expected } = await getLandingIntegrationConfig();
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
    console.error('[LANDING_API_KEY] middleware error:', err);
    return res.status(500).json({ message: 'Gagal memvalidasi API key.' });
  }
}
