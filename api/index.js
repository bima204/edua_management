import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, verifyDatabase } from './database.js';
import { ensureDefaultAdmin, login, getMe } from './controllers/authController.js';
import { getDashboardSummary, getOwnerOverview } from './controllers/dashboardController.js';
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
import {
  listSiswa,
  createSiswa,
  updateSiswaStatus,
  deleteSiswa,
  listTutor,
  createTutor,
  toggleTutorActive,
  deleteTutor,
} from './controllers/peopleController.js';
import {
  listProspek,
  createProspek,
  createPublicIntake,
  updateTahapProspek,
  convertProspekToSiswa,
  deleteProspek,
} from './controllers/crmController.js';
import {
  listSesi,
  createSesi,
  updateStatusSesi,
  deleteSesi,
  listPengganti,
  createPengganti,
  completePengganti,
  rejectPengganti,
} from './controllers/scheduleController.js';
import {
  listTagihan,
  createTagihan,
  recordPembayaran,
  listJurnal,
  createJurnalManual,
  getLaporanKeuangan,
  getBukuBesar,
  getArusKas,
} from './controllers/financeController.js';
import { getPayrollSummary, payTutorPayroll, kioskCheckin } from './controllers/payrollController.js';
import {
  getSettings,
  updateSettings,
  listJurnalMengajar,
  saveJurnalMengajar,
  getTodoHub,
  getStudentPortal,
  listPengguna,
  createPengguna,
  togglePengguna,
  changePassword,
} from './controllers/systemController.js';
import multer from 'multer';
import {
  listPaket,
  createPaket,
  enrollSiswaPaket,
  listOtherIncome,
  createBarang,
  recordPenjualanLain,
  listReviewsAndHolidays,
  createHoliday,
  deleteHoliday,
  createReview,
} from './controllers/extraModulesController.js';
import {
  verifyApiKey,
  getLandingConfig,
  listCabang,
  createCabang,
  listApiKeys,
  createApiKey,
  deleteApiKey,
  receiveExamResult,
  listExamResults,
} from './controllers/ecosystemController.js';
import {
  listPresensiStaf,
  createPresensiStaf,
  deletePresensiStaf,
} from './controllers/attendanceController.js';
import {
  receiveExamResultPush,
  listAdminExamResults,
  syncAdminExamResults,
  getAdminExamIntegrationConfig,
  updateAdminExamIntegrationConfig,
} from './controllers/examIntegrationController.js';
import {
  receiveLandingPaymentPush,
  listAdminLandingPayments,
  syncAdminLandingPayments,
  getAdminLandingIntegrationConfig,
  updateAdminLandingIntegrationConfig,
} from './controllers/landingIntegrationController.js';
import { verifyLandingApiKey } from './middleware/landingApiKeyMiddleware.js';
import { verifyExamApiKey } from './middleware/examApiKeyMiddleware.js';
import { verifyToken, requireRoles } from './middleware/authMiddleware.js';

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
app.get('/api/dashboard/owner', verifyToken, requireRoles('owner'), getOwnerOverview);

// Master Data (terproteksi JWT)
app.get('/api/master/overview', verifyToken, getMasterOverview);
app.post('/api/master/tahun-ajaran', verifyToken, createTahunAjaran);
app.patch('/api/master/tahun-ajaran/:id/activate', verifyToken, activateTahunAjaran);
app.delete('/api/master/tahun-ajaran/:id', verifyToken, deleteTahunAjaran);
app.post('/api/master/mata-pelajaran', verifyToken, createMataPelajaran);
app.delete('/api/master/mata-pelajaran/:id', verifyToken, deleteMataPelajaran);
app.post('/api/master/program-belajar', verifyToken, createProgramBelajar);
app.delete('/api/master/program-belajar/:id', verifyToken, deleteProgramBelajar);

// Presensi & Rekap Staf/Tutor (Admin Recap — Non-GPS)
app.get('/api/presensi-staf', verifyToken, listPresensiStaf);
app.post('/api/presensi-staf', verifyToken, createPresensiStaf);
app.delete('/api/presensi-staf/:id', verifyToken, deletePresensiStaf);

// Audit Trail (Khusus Owner)
app.get('/api/audit-logs', verifyToken, requireRoles('owner'), getAuditLogs);

// Direktori Siswa & Tutor
app.get('/api/siswa', verifyToken, listSiswa);
app.post('/api/siswa', verifyToken, createSiswa);
app.patch('/api/siswa/:id/status', verifyToken, updateSiswaStatus);
app.delete('/api/siswa/:id', verifyToken, deleteSiswa);

app.get('/api/tutor', verifyToken, listTutor);
app.post('/api/tutor', verifyToken, createTutor);
app.patch('/api/tutor/:id/toggle', verifyToken, toggleTutorActive);
app.delete('/api/tutor/:id', verifyToken, deleteTutor);

// CRM Leads Pipeline
app.get('/api/prospek', verifyToken, listProspek);
app.post('/api/prospek', verifyToken, createProspek);
app.patch('/api/prospek/:id/tahap', verifyToken, updateTahapProspek);
app.post('/api/prospek/:id/convert', verifyToken, convertProspekToSiswa);
app.delete('/api/prospek/:id', verifyToken, deleteProspek);

// Schedule Board & Substitute Tutor (Pengalihan Honor Otomatis)
app.get('/api/sesi', verifyToken, listSesi);
app.post('/api/sesi', verifyToken, createSesi);
app.patch('/api/sesi/:id/status', verifyToken, updateStatusSesi);
app.delete('/api/sesi/:id', verifyToken, deleteSesi);

app.get('/api/pengganti', verifyToken, listPengganti);
app.post('/api/pengganti', verifyToken, createPengganti);
app.post('/api/pengganti/:id/approve', verifyToken, completePengganti);
app.post('/api/pengganti/:id/reject', verifyToken, rejectPengganti);

// Keuangan & Akuntansi Double-Entry Anti-Bug
app.get('/api/keuangan/tagihan', verifyToken, listTagihan);
app.post('/api/keuangan/tagihan', verifyToken, createTagihan);
app.post('/api/keuangan/tagihan/:id/bayar', verifyToken, recordPembayaran);

app.get('/api/akuntansi/jurnal', verifyToken, listJurnal);
app.post('/api/akuntansi/jurnal', verifyToken, createJurnalManual);
app.get('/api/akuntansi/laporan', verifyToken, getLaporanKeuangan);
app.get('/api/akuntansi/buku-besar', verifyToken, getBukuBesar);
app.get('/api/akuntansi/arus-kas', verifyToken, getArusKas);

// Pengguna (Khusus Owner) & Ganti Password (Semua Role)
app.get('/api/pengguna', verifyToken, requireRoles('owner'), listPengguna);
app.post('/api/pengguna', verifyToken, requireRoles('owner'), createPengguna);
app.patch('/api/pengguna/:id/toggle', verifyToken, requireRoles('owner'), togglePengguna);
app.put('/api/auth/change-password', verifyToken, changePassword);

// Paket Belajar & Enrollment, Other Income & Stok, Hari Libur, Two-Way Reviews
app.get('/api/paket', verifyToken, listPaket);
app.post('/api/paket', verifyToken, createPaket);
app.post('/api/paket/enroll', verifyToken, enrollSiswaPaket);

app.get('/api/other-income', verifyToken, listOtherIncome);
app.post('/api/other-income/barang', verifyToken, createBarang);
app.post('/api/other-income/jual', verifyToken, recordPenjualanLain);

app.get('/api/reviews-holidays', verifyToken, listReviewsAndHolidays);
app.post('/api/holidays', verifyToken, createHoliday);
app.delete('/api/holidays/:id', verifyToken, deleteHoliday);
app.post('/api/reviews', verifyToken, createReview);

// Ekosistem 3 Produk: Landing Page Config, Cabang, API Keys & EduA Exam Bridge
app.get('/api/public/landing-config', getLandingConfig);
app.get('/api/cabang', verifyToken, listCabang);
app.post('/api/cabang', verifyToken, requireRoles('owner'), createCabang);
app.get('/api/integrasi/api-keys', verifyToken, requireRoles('owner'), listApiKeys);
app.post('/api/integrasi/api-keys', verifyToken, requireRoles('owner'), createApiKey);
app.delete('/api/integrasi/api-keys/:id', verifyToken, requireRoles('owner'), deleteApiKey);
app.post('/api/integrasi/exam/results', verifyApiKey, receiveExamResult);
app.get('/api/integrasi/exam/results', verifyToken, listExamResults);

// Integrasi Hybrid EduA Exam (Push Webhook X-API-Key + Admin List, Config & Pull Sync)
app.post('/api/integration/exam-results', verifyExamApiKey, receiveExamResultPush);
app.get('/api/admin/exam-results', verifyToken, listAdminExamResults);
app.post('/api/admin/exam-results/sync', verifyToken, syncAdminExamResults);
app.get('/api/admin/exam-integration/config', verifyToken, getAdminExamIntegrationConfig);
app.post('/api/admin/exam-integration/config', verifyToken, updateAdminExamIntegrationConfig);

// Integrasi Hybrid Company Profile / Landing Page & Payment Gateway
app.post('/api/integration/landing-payments', verifyLandingApiKey, receiveLandingPaymentPush);
app.get('/api/admin/landing-payments', verifyToken, listAdminLandingPayments);
app.post('/api/admin/landing-payments/sync', verifyToken, syncAdminLandingPayments);
app.get('/api/admin/landing-integration/config', verifyToken, getAdminLandingIntegrationConfig);
app.post('/api/admin/landing-integration/config', verifyToken, updateAdminLandingIntegrationConfig);

// Upload file statis via Multer ke api/static/uploads (sesuai tech.md)
const uploadDir = path.join(__dirname, 'static/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 5 * 1024 * 1024 } });
app.post('/api/upload', verifyToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'File tidak ditemukan.' });
  return res.status(201).json({ url: `/static/uploads/${req.file.filename}`, originalName: req.file.originalname });
});

// Payroll Otomatis & Front-Desk Kiosk
app.get('/api/keuangan/payroll', verifyToken, getPayrollSummary);
app.post('/api/keuangan/payroll/:tutorId/bayar', verifyToken, payTutorPayroll);
app.post('/api/presensi/kiosk-checkin', kioskCheckin);

// Pengaturan, Jurnal Mengajar & To-do Hub
app.get('/api/pengaturan', verifyToken, getSettings);
app.put('/api/pengaturan', verifyToken, requireRoles('owner'), updateSettings);
app.get('/api/jurnal-mengajar', verifyToken, listJurnalMengajar);
app.put('/api/jurnal-mengajar/:id', verifyToken, saveJurnalMengajar);
app.get('/api/todo', verifyToken, getTodoHub);
app.post('/api/public/intake', createPublicIntake);
app.post('/api/public/portal', getStudentPortal);
app.get('/api/public/areas', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, nama_area, latitude, longitude, radius_meter, keterangan FROM area_presensi ORDER BY id');
  res.json({ areas: rows });
});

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
