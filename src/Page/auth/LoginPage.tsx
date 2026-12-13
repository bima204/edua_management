import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/services/authContext';

const FEATURE_PILLS = [
  'Presensi GPS Staf & Cabang',
  'Penjadwalan & Substitute Otomatis',
  'Akuntansi Double-Entry & Payroll',
];

export function LoginPage() {
  const [email, setEmail] = useState('owner@edua.id');
  const [password, setPassword] = useState('owner123');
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
    <div
      className="relative flex min-h-screen w-full overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 12% 18%, rgba(219, 234, 254, 0.95) 0%, rgba(255, 255, 255, 0.9) 45%, rgba(254, 226, 226, 0.55) 100%)',
      }}
    >
      {/* Gelombang cahaya melengkung halus di bagian bawah */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-56 w-full opacity-60 sm:h-72"
      >
        <defs>
          <linearGradient id="eduaWave1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D3587" stopOpacity="0.14" />
            <stop offset="55%" stopColor="#2B52C4" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#E41A2C" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="eduaWave2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FCA5A5" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path
          fill="url(#eduaWave1)"
          d="M0,192L60,181.3C120,171,240,149,360,165.3C480,181,600,235,720,240C840,245,960,203,1080,181.3C1200,160,1320,160,1380,160L1440,160L1440,320L0,320Z"
        />
        <path
          fill="url(#eduaWave2)"
          d="M0,256L80,234.7C160,213,320,171,480,181.3C640,192,800,256,960,261.3C1120,267,1280,213,1360,186.7L1440,160L1440,320L0,320Z"
        />
      </svg>

      {/* Container Utama */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-between px-6 py-8 lg:flex-row lg:items-center lg:gap-16 lg:px-12">
        {/* Sisi Kiri — Branding & Hero Visual */}
        <div className="flex flex-1 flex-col justify-between lg:min-h-[560px]">
          {/* Pojok Kiri Atas: Logo melayang langsung tanpa kotak pembatas */}
          <div className="flex items-center gap-3">
            <img
              src="/logo-edua.jpeg"
              alt="EduA Indonesia"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-11 w-11 rounded-xl bg-transparent object-contain mix-blend-multiply"
            />
            <span className="text-lg font-extrabold tracking-tight text-[#1D3587]">
              Edu<span className="text-[#E41A2C]">A</span> Management
            </span>
          </div>

          {/* Area Kiri Tengah: Tipografi Besar + Floating Pill Badges */}
          <div className="my-10 lg:my-0">
            <h1 className="text-6xl font-black tracking-tight sm:text-7xl lg:text-[84px] lg:leading-none">
              <span className="text-[#E41A2C]">Edu</span>
              <span className="text-[#1D3587]">A</span>
            </h1>
            <p className="mt-4 max-w-md text-lg font-semibold leading-snug text-slate-600 sm:text-xl">
              Platform Manajemen Bimbingan Belajar Terpadu
            </p>

            {/* Floating Feature Pill Badges */}
            <div className="mt-8 flex flex-col items-start gap-3">
              {FEATURE_PILLS.map((label, idx) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2.5 rounded-full bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-lg shadow-blue-900/5 ring-1 ring-white/80 backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-xl"
                  style={{ marginLeft: idx === 1 ? '1.25rem' : idx === 2 ? '0.5rem' : '0' }}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden text-xs font-medium text-slate-400 lg:block">
            © 2026 EduA Indonesia
          </div>
        </div>

        {/* Sisi Kanan — Kartu Form Melayang */}
        <div className="w-full lg:w-[440px] lg:shrink-0">
          <div className="rounded-2xl bg-white/95 p-8 shadow-xl shadow-blue-950/10 backdrop-blur-md sm:p-10">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Masuk ke Edu<span className="text-[#E41A2C]">A</span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Gunakan akun terdaftar untuk mengakses workspace.
            </p>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#E41A2C]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-600">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="nama@edua.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-slate-100/90 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-slate-100 focus:ring-2 focus:ring-[#1D3587]/25"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-600">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-slate-100/90 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-slate-100 focus:ring-2 focus:ring-[#1D3587]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#1D3587]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D3587] to-[#2B52C4] py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? 'Memproses...' : 'Masuk'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <div className="mt-6 rounded-xl bg-slate-50/90 p-3.5 text-[11px] leading-relaxed text-slate-500">
              <div className="mb-1 font-bold text-slate-700">Akun Tersedia:</div>
              <div>Owner: <code className="font-mono text-slate-700">owner@edua.id</code> / <code className="font-mono text-slate-700">owner123</code></div>
              <div>Admin Pusat: <code className="font-mono text-slate-700">pusat@edua.id</code> / <code className="font-mono text-slate-700">pusat123</code></div>
              <div>Admin Cabang: <code className="font-mono text-slate-700">cabang@edua.id</code> / <code className="font-mono text-slate-700">cabang123</code></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
