import { useEffect, useState, type FormEvent } from 'react';
import { UserCog, Plus, KeyRound, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { api } from '@/services/api';

interface UserRow {
  id: number;
  nama_lengkap: string;
  email: string;
  telepon: string | null;
  status_kepegawaian: string;
  status_aktif: number;
  nama_peran: string;
  nama_cabang: string | null;
}
interface RoleRow { id: number; kode: string; nama: string; }
interface CabangRow { id: number; kode: string; nama: string; }

export function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [cabang, setCabang] = useState<CabangRow[]>([]);
  const [form, setForm] = useState({ nama_lengkap: '', email: '', telepon: '', password: '', peran_id: '', cabang_id: '' });
  const [pwForm, setPwForm] = useState({ password_lama: '', password_baru: '' });
  const [showNewUserPw, setShowNewUserPw] = useState(false);
  const [showOldPw, setShowOldPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async () => {
    try {
      const res = await api.get('/pengguna');
      setUsers(res.data.users || []);
      setRoles(res.data.roles || []);
      setCabang(res.data.cabang || []);
    } catch {
      notify('err', 'Gagal memuat daftar pengguna.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/pengguna', form);
      notify('ok', res.data.message);
      setForm({ nama_lengkap: '', email: '', telepon: '', password: '', peran_id: '', cabang_id: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah pengguna.');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await api.patch(`/pengguna/${id}/toggle`);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengubah status.');
    }
  };

  const handleChangePw = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/change-password', pwForm);
      notify('ok', res.data.message);
      setPwForm({ password_lama: '', password_baru: '' });
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengganti kata sandi.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <UserCog className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Manajemen Pengguna & Keamanan Akun
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Kelola akun admin, staf keuangan, tutor, dan ganti kata sandi akun Anda.
        </p>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Pengguna Baru</h2>
            <input required placeholder="Nama Lengkap *" value={form.nama_lengkap} onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <div className="relative">
              <input required type={showNewUserPw ? 'text' : 'password'} minLength={6} placeholder="Kata Sandi (min. 6) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-10 text-sm dark:border-slate-700 dark:bg-slate-800" />
              <button type="button" onClick={() => setShowNewUserPw((v) => !v)} title={showNewUserPw ? 'Sembunyikan' : 'Lihat'} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-edua-navy">
                {showNewUserPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <select required value={form.peran_id} onChange={(e) => setForm({ ...form, peran_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Peran / Role * --</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.nama}</option>)}
            </select>
            <select value={form.cabang_id} onChange={(e) => setForm({ ...form, cabang_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Cabang (default: Pusat) --</option>
              {cabang.map((c) => <option key={c.id} value={c.id}>{c.nama}</option>)}
            </select>
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Tambah Pengguna
            </button>
          </form>

          <form onSubmit={handleChangePw} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-sm font-bold"><KeyRound className="h-4 w-4 text-edua-red" /> Ganti Kata Sandi Saya</h2>
            <div className="relative">
              <input required type={showOldPw ? 'text' : 'password'} placeholder="Kata sandi lama" value={pwForm.password_lama} onChange={(e) => setPwForm({ ...pwForm, password_lama: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-10 text-sm dark:border-slate-700 dark:bg-slate-800" />
              <button type="button" onClick={() => setShowOldPw((v) => !v)} title={showOldPw ? 'Sembunyikan' : 'Lihat'} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-edua-navy">
                {showOldPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="relative">
              <input required type={showNewPw ? 'text' : 'password'} minLength={6} placeholder="Kata sandi baru (min. 6)" value={pwForm.password_baru} onChange={(e) => setPwForm({ ...pwForm, password_baru: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-10 text-sm dark:border-slate-700 dark:bg-slate-800" />
              <button type="button" onClick={() => setShowNewPw((v) => !v)} title={showNewPw ? 'Sembunyikan' : 'Lihat'} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-edua-navy">
                {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button className="w-full rounded-xl bg-edua-red py-2.5 text-xs font-bold text-white hover:bg-edua-red-dark">
              Perbarui Kata Sandi
            </button>
          </form>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Peran</th>
                <th className="px-4 py-3">Cabang</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{u.nama_lengkap}</div>
                    <div className="font-mono text-[11px] text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="rounded-md bg-edua-navy-soft px-2 py-0.5 font-semibold text-edua-navy">{u.nama_peran}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{u.nama_cabang || 'Pusat'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleToggle(u.id)}
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${u.status_aktif ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                    >
                      {u.status_aktif ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
