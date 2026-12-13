import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'edua_jwt_secret_change_me_in_production_2026';

export function resolveActiveBranchId(req) {
  if (req.user?.role === 'owner') {
    const raw = String(req.headers['x-cabang-id'] ?? req.query.cabangId ?? '').trim().toLowerCase();
    if (!raw || raw === 'all') return null; // Owner: null = semua cabang
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }
  const own = Number(req.user?.cabangId || 0);
  return own > 0 ? own : 1;
}

export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Token autentikasi tidak ditemukan.' });
  }

  try {
    req.user = jwt.verify(token, getSecret());
    req.activeBranchId = resolveActiveBranchId(req);
    return next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
}

export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Anda tidak memiliki izin untuk mengakses fitur ini.' });
    }
    return next();
  };
}
