import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock, Mail, ArrowRight, AlertCircle, CheckCircle2, Eye, EyeOff, Loader2,
} from 'lucide-react';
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
    setInfoMsg('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      if (rememberMe) {
        localStorage.setItem('edua_remember_email', email.trim());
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
      className="relative flex min-h-screen w-full items-center overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 48%, #FFF1F2 100%)',
      }}
    >
      {/* Gelombang bersih bernuansa biru & merah EduA */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-52 w-full sm:h-64"
      >
        <defs>
          <linearGradient id="eduaWaveClean1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1D3587" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#3B82F6" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#E41A2C" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="eduaWaveClean2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FECDD3" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          fill="url(#eduaWaveClean1)"
          d="M0,192L80,181.3C160,171,320,149,480,165.3C640,181,800,235,960,240C1120,245,1280,203,1360,181.3L1440,160L1440,320L0,320Z"
        />
        <path
          fill="url(#eduaWaveClean2)"
          d="M0,256L80,240C160,224,320,192,480,197.3C640,203,800,245,960,250.7C1120,256,1280,224,1360,208L1440,192L1440,320L0,320Z"
        />
      </svg>

      {/* Container lebih lebar & dua kolom sejajar vertikal */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-12 lg:grid-cols-12 lg:gap-16 lg:px-14">
        {/* Sisi Kiri — Branding & Ringkasan Fitur */}
        <div className="flex flex-col items-start lg:col-span-7">
          <img
            src="/logo-edua.png"
            alt="EduA Indonesia"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="-ml-5 h-52 w-auto object-contain sm:-ml-7 sm:h-60"
          />

          <div className="-mt-6 space-y-2.5 sm:-mt-8">
            <div className="text-sm font-extrabold uppercase tracking-[0.22em] text-[#1D3587]">
              Management System
            </div>
            <h1 className="max-w-xl text-2xl font-bold leading-snug text-slate-800 sm:text-3xl">
              Platform Manajemen Bimbingan Belajar Terpadu
            </h1>
          </div>

          <div className="mt-7 flex flex-col items-start gap-2.5">
            {FEATURE_PILLS.map((label) => (
              <div
                key={label}
                className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm shadow-blue-900/5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sisi Kanan — Kartu Login */}
        <div className="relative w-full lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] opacity-60 blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, rgba(29, 53, 135, 0.18), transparent 60%), radial-gradient(circle at 80% 85%, rgba(228, 26, 44, 0.12), transparent 60%)',
            }}
          />
          <div className="rounded-2xl border border-slate-200/70 bg-white p-8 shadow-2xl shadow-blue-950/10 sm:p-10">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Masuk ke <span className="text-[#E41A2C]">Edu</span>
              <span className="text-[#1D3587]">A</span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Gunakan akun terdaftar untuk mengakses workspace.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-semibold text-[#C81E1E]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-[13px] font-medium text-[#1D3587]">
                {infoMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="nama@edua.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1D3587] focus:bg-white focus:ring-4 focus:ring-[#1D3587]/12"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMsg('Silakan hubungi Owner EduA untuk reset kata sandi akun Anda.')
                    }
                    className="text-[13px] font-semibold text-[#1D3587] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1D3587] focus:bg-white focus:ring-4 focus:ring-[#1D3587]/12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#1D3587]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 py-1 text-sm font-medium text-slate-700 select-none">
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D3587] to-[#2B52C4] py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                  </>
                ) : (
                  <>
                    Masuk <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 space-y-1.5 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
              <p>Butuh bantuan akses? Hubungi pengelola pusat EduA.</p>
              <p className="font-medium text-slate-500">© 2026 EduA Indonesia</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
