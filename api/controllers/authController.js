import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../database.js';
import { recordAuditLog } from '../services/auditLogger.js';

const getSecret = () => process.env.JWT_SECRET || 'edua_jwt_secret_change_me_in_production_2026';

export async function ensureDefaultAdmin() {
  const [existing] = await pool.query('SELECT id FROM pengguna WHERE email = ? LIMIT 1', ['admin@edua.id']);
  if (existing.length > 0) return;

  const [roles] = await pool.query('SELECT id FROM peran WHERE kode = ? LIMIT 1', ['super_admin']);
  const [branches] = await pool.query('SELECT id FROM cabang WHERE kode = ? LIMIT 1', ['PUSAT']);
  if (!roles.length) return;

  const hash = await bcrypt.hash('admin123', 10);
  await pool.query(
    `INSERT INTO pengguna (cabang_id, peran_id, kode_pegawai, nama_lengkap, email, telepon, kata_sandi, status_kepegawaian, status_aktif)
     VALUES (?, ?, 'EDU-0001', 'Super Admin EduA', 'admin@edua.id', '+62 812-0000-0000', ?, 'tetap', 1)`,
    [branches[0]?.id ?? null, roles[0].id, hash]
  );
  console.log('[SEED] Akun default dibuat: admin@edua.id / admin123');
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan kata sandi wajib diisi.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.nama_lengkap, u.email, u.kata_sandi, u.url_avatar, u.cabang_id,
              r.kode AS peran_kode, r.nama AS peran_nama, b.nama AS cabang_nama
       FROM pengguna u
       JOIN peran r ON r.id = u.peran_id
       LEFT JOIN cabang b ON b.id = u.cabang_id
       WHERE u.email = ? AND u.status_aktif = 1
       LIMIT 1`,
      [email]
    );

    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.kata_sandi))) {
      return res.status(401).json({ message: 'Email atau kata sandi tidak valid.' });
    }

    const token = jwt.sign(
      { sub: user.id, role: user.peran_kode, cabangId: user.cabang_id },
      getSecret(),
      { expiresIn: '12h' }
    );

    await pool.query('UPDATE pengguna SET login_terakhir = NOW() WHERE id = ?', [user.id]);

    await recordAuditLog({
      req,
      penggunaId: user.id,
      cabangId: user.cabang_id,
      modul: 'autentikasi',
      aksi: 'LOGIN',
      tipeEntitas: 'pengguna',
      idEntitas: user.id,
      keterangan: `${user.nama_lengkap} (${user.email}) masuk ke sistem`,
    });

    return res.json({
      token,
      user: {
        id: user.id,
        fullName: user.nama_lengkap,
        email: user.email,
        avatarUrl: user.url_avatar,
        roleSlug: user.peran_kode,
        roleName: user.peran_nama,
        branchId: user.cabang_id,
        branchName: user.cabang_nama,
      },
    });
  } catch (err) {
    console.error('[AUTH] login error:', err);
    return res.status(500).json({ message: 'Terjadi kesalahan saat memproses login.' });
  }
}

export async function getMe(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.nama_lengkap, u.email, u.url_avatar, u.cabang_id,
              r.kode AS peran_kode, r.nama AS peran_nama, b.nama AS cabang_nama
       FROM pengguna u
       JOIN peran r ON r.id = u.peran_id
       LEFT JOIN cabang b ON b.id = u.cabang_id
       WHERE u.id = ? AND u.status_aktif = 1
       LIMIT 1`,
      [req.user.sub]
    );

    const user = rows[0];
    if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });

    return res.json({
      user: {
        id: user.id,
        fullName: user.nama_lengkap,
        email: user.email,
        avatarUrl: user.url_avatar,
        roleSlug: user.peran_kode,
        roleName: user.peran_nama,
        branchId: user.cabang_id,
        branchName: user.cabang_nama,
      },
    });
  } catch (err) {
    console.error('[AUTH] getMe error:', err);
    return res.status(500).json({ message: 'Gagal memuat profil pengguna.' });
  }
}
