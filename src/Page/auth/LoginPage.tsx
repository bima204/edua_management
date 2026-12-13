import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, AlertCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/services/authContext';

export function LoginPage() {
  const [email, setEmail] = useState('admin@edua.id');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal masuk. Periksa kembali email dan kata sandi Anda.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2">
        {/* Brand Side */}
        <div className="flex flex-col justify-between bg-edua-navy p-8 text-white">
          <div>
            <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 px-3 py-2 backdrop-blur-sm">
              <img
                src="/logo-edua.jpeg"
                alt="EduA Indonesia"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="h-10 w-10 rounded-xl bg-white object-cover"
              />
              <div>
                <div className="text-base font-extrabold tracking-tight">
                  Edu<span className="text-red-300">A</span> Management
                </div>
                <div className="text-[10px] uppercase tracking-widest text-blue-200">
                  Indonesia
                </div>
              </div>
            </div>

            <h1 className="mt-8 text-2xl font-extrabold leading-snug">
              Kelola operasional, jadwal, presensi GPS, payroll, & akuntansi dalam satu platform.
            </h1>
            <p className="mt-3 text-sm text-blue-100/90">
              Dirancang khusus untuk EduA Indonesia — menggabungkan kecepatan operasional modern dengan disiplin akuntansi double-entry.
            </p>
          </div>

          <div className="mt-8 flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs text-blue-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
            <span>Akses aman dengan enkripsi akun dan riwayat aktivitas</span>
          </div>
        </div>

        {/* Form Side */}
        <div className="flex flex-col justify-center p-8">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Masuk ke Edu<span className="text-edua-red">A</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Gunakan akun terdaftar untuk mengakses workspace.
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-edua-red-soft px-3.5 py-2.5 text-xs font-medium text-edua-red">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-edua-navy focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:border-blue-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-edua-navy focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:border-blue-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-edua-navy dark:hover:text-blue-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-edua-navy py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-edua-navy-dark disabled:opacity-60"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Akun Demo:</span>{' '}
            <code className="font-mono">admin@edua.id</code> / <code className="font-mono">admin123</code>
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs font-semibold">
            <Link to="/portal" className="text-edua-navy hover:underline dark:text-blue-300">
              Portal Siswa / Wali →
            </Link>
            <Link to="/daftar" className="text-edua-red hover:underline">
              Formulir Pendaftaran →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
