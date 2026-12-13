import { useState, type FormEvent } from 'react';
import { KeyRound, User, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/services/authContext';

export function AccountPage() {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ password_lama: '', password_baru: '', konfirmasi: '' });
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (pwForm.password_baru !== pwForm.konfirmasi) {
      return notify('err', 'Konfirmasi kata sandi baru tidak cocok.');
    }
    try {
      const res = await api.put('/auth/change-password', {
        password_lama: pwForm.password_lama,
        password_baru: pwForm.password_baru,
      });
      notify('ok', res.data.message);
      setPwForm({ password_lama: '', password_baru: '', konfirmasi: '' });
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal mengganti kata sandi.'
      );
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <User className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Pengaturan Akun
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Lihat informasi akun Anda dan perbarui kata sandi secara berkala.
        </p>
      </div>

      {/* Info Akun */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-edua-navy text-base font-extrabold text-white">
            {(user?.fullName || 'ED').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-base font-extrabold">{user?.fullName}</div>
            <div className="text-xs text-slate-500">{user?.email}</div>
            <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-bold">
              <span className="rounded-md bg-edua-navy-soft px-2 py-0.5 text-edua-navy">{user?.roleName}</span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {user?.branchName || 'Pusat'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            toast.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-edua-red-soft text-edua-red'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      {/* Ganti Kata Sandi */}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <KeyRound className="h-4 w-4 text-edua-red" /> Ganti Kata Sandi
        </h2>

        <div className="relative">
          <input
            required
            type={showOld ? 'text' : 'password'}
            placeholder="Kata sandi lama"
            value={pwForm.password_lama}
            onChange={(e) => setPwForm({ ...pwForm, password_lama: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3.5 pr-10 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="button"
            onClick={() => setShowOld((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-edua-navy"
          >
            {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <div className="relative">
          <input
            required
            minLength={6}
            type={showNew ? 'text' : 'password'}
            placeholder="Kata sandi baru (minimal 6 karakter)"
            value={pwForm.password_baru}
            onChange={(e) => setPwForm({ ...pwForm, password_baru: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3.5 pr-10 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-edua-navy"
          >
            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <input
          required
          minLength={6}
          type={showNew ? 'text' : 'password'}
          placeholder="Ulangi kata sandi baru"
          value={pwForm.konfirmasi}
          onChange={(e) => setPwForm({ ...pwForm, konfirmasi: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
        />

        <button className="w-full rounded-xl bg-edua-navy py-2.5 text-sm font-bold text-white transition hover:bg-edua-navy-dark">
          Simpan Kata Sandi Baru
        </button>
      </form>
    </div>
  );
}
