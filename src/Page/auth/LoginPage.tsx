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
  const [email, setEmail] = useState(() => localStorage.getItem('edua_remember_email') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem('edua_remember_email'));
  const [showPassword, setShowPassword] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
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
      if (rememberMe) {
        localStorage.setItem('edua_remember_email', email);
      } else {
        localStorage.removeItem('edua_remember_email');
      }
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
      {/* Gelombang cahaya melengkung dengan saturasi lembut yang tegas */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-60 w-full opacity-90 sm:h-80"
      >
        <defs>
          <linearGradient id="eduaWave1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D3587" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#4F46E5" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#E41A2C" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="eduaWave2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#A78BFA" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0.24" />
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
        <div className="flex flex-1 flex-col justify-center lg:min-h-[560px]">
          <div className="my-8 lg:my-0 lg:-mt-6">
            <img
              src="/logo-edua.png"
              alt="EduA Indonesia"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="-ml-6 h-48 w-auto object-contain sm:-ml-8 sm:h-56"
            />
            <div className="-mt-10 flex items-center gap-3 sm:-mt-12">
              <span className="h-[3px] w-9 rounded-full bg-[#E41A2C]" />
              <span className="text-xs font-extrabold uppercase tracking-[0.28em] text-[#1D3587]">
                Management System
              </span>
            </div>
            <p className="mt-2.5 max-w-lg text-lg font-medium leading-relaxed text-slate-600 sm:text-xl">
              Platform Manajemen Bimbingan Belajar Terpadu
            </p>

            {/* Floating Feature Pill Badges — lebih ringkas & rapat */}
            <div className="mt-6 flex flex-col items-start gap-2">
              {FEATURE_PILLS.map((label) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/95 bg-white/95 px-4 py-2 text-sm font-semibold text-slate-700 shadow-md shadow-blue-900/10 ring-1 ring-blue-100/80 backdrop-blur-md transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sisi Kanan — Kartu Form Melayang + Ambient Glow */}
        <div className="relative w-full lg:w-[440px] lg:shrink-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] opacity-70 blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, rgba(29, 53, 135, 0.22), transparent 60%), radial-gradient(circle at 80% 85%, rgba(228, 26, 44, 0.16), transparent 60%)',
            }}
          />
          <div className="rounded-2xl border border-white/80 bg-white/95 p-8 shadow-2xl shadow-blue-950/15 backdrop-blur-md sm:p-10">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Masuk ke <span className="text-[#E41A2C]">Edu</span>
              <span className="text-[#1D3587]">A</span>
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

            {infoMsg && (
              <div className="mt-5 rounded-xl bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-[#1D3587]">
                {infoMsg}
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
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-600">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMsg('Silakan hubungi Owner EduA untuk reset kata sandi akun Anda.')
                    }
                    className="text-xs font-semibold text-[#1D3587] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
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

              <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#1D3587]"
                />
                <span>Ingat saya</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D3587] to-[#2B52C4] py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? 'Memproses...' : 'Masuk'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
            <div className="mt-6 text-center text-xs font-medium text-slate-400">
              © 2026 EduA Indonesia
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
