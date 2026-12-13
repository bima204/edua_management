import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, verifyDatabase } from './database.js';
import { ensureDefaultAdmin, login, getMe } from './controllers/authController.js';
import { getDashboardSummary } from './controllers/dashboardController.js';
import {
  getMasterOverview,
  createTahunAjaran,
  activateTahunAjaran,
  deleteTahunAjaran,
  createMataPelajaran,
  deleteMataPelajaran,
  createProgramBelajar,
  deleteProgramBelajar,
  getAuditLogs,
} from './controllers/masterController.js';
import { verifyToken } from './middleware/authMiddleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT || 5001);

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/static', express.static(path.join(__dirname, 'static')));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS db, VERSION() AS version');
    res.json({
      status: 'ok',
      service: 'EduA Management API',
      database: rows[0]?.db ?? null,
      mysqlVersion: rows[0]?.version ?? null,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Gagal terhubung ke MySQL (pastikan XAMPP MySQL aktif).',
      error: err.message,
    });
  }
});

// Autentikasi
app.post('/api/auth/login', login);
app.get('/api/auth/me', verifyToken, getMe);

// Dashboard
app.get('/api/dashboard/summary', verifyToken, getDashboardSummary);

// Master Data (terproteksi JWT)
app.get('/api/master/overview', verifyToken, getMasterOverview);
app.post('/api/master/tahun-ajaran', verifyToken, createTahunAjaran);
app.patch('/api/master/tahun-ajaran/:id/activate', verifyToken, activateTahunAjaran);
app.delete('/api/master/tahun-ajaran/:id', verifyToken, deleteTahunAjaran);
app.post('/api/master/mata-pelajaran', verifyToken, createMataPelajaran);
app.delete('/api/master/mata-pelajaran/:id', verifyToken, deleteMataPelajaran);
app.post('/api/master/program-belajar', verifyToken, createProgramBelajar);
app.delete('/api/master/program-belajar/:id', verifyToken, deleteProgramBelajar);

// Audit Trail
app.get('/api/audit-logs', verifyToken, getAuditLogs);

// Production: sajikan hasil build Vite dari dist/
const distDir = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  try {
    await verifyDatabase();
    await ensureDefaultAdmin();
  } catch (err) {
    console.error('[API] Peringatan koneksi DB:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`[API] EduA Management API aktif di http://localhost:${PORT}`);
  });
}

start();
