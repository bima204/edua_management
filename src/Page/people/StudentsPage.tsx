import { useEffect, useState, type FormEvent } from 'react';
import { Users, Plus, Search, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';

interface Siswa {
  id: number;
  nis: string;
  nama_lengkap: string;
  telepon: string | null;
  telepon_wali: string | null;
  email: string | null;
  asal_sekolah: string | null;
  jenjang_kelas: string | null;
  kode_akses_wali: string | null;
  status: 'aktif' | 'cuti' | 'alumni' | 'nonaktif';
}

const STATUS_BADGE: Record<Siswa['status'], string> = {
  aktif: 'bg-emerald-50 text-emerald-700',
  cuti: 'bg-amber-50 text-amber-800',
  alumni: 'bg-edua-navy-soft text-edua-navy',
  nonaktif: 'bg-slate-100 text-slate-500',
};

export function StudentsPage() {
  const [rows, setRows] = useState<Siswa[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    nama_lengkap: '',
    nis: '',
    telepon: '',
    telepon_wali: '',
    asal_sekolah: '',
    jenjang_kelas: '',
  });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async (search = q, st = statusFilter) => {
    try {
      const res = await api.get('/siswa', { params: { q: search, status: st } });
      setRows(res.data.siswa || []);
    } catch {
      notify('err', 'Gagal memuat data siswa.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/siswa', form);
      notify('ok', res.data.message);
      setForm({ nama_lengkap: '', nis: '', telepon: '', telepon_wali: '', asal_sekolah: '', jenjang_kelas: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah siswa.');
    }
  };

  const handleStatus = async (id: number, status: Siswa['status']) => {
    try {
      await api.patch(`/siswa/${id}/status`, { status });
      notify('ok', 'Status siswa diperbarui.');
      load();
    } catch {
      notify('err', 'Gagal mengubah status.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await api.delete(`/siswa/${id}`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menghapus siswa.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Users className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Direktori Siswa
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">Kelola profil siswa, kode akses wali 6 digit, dan status aktif.</p>
        </div>
        <span className="rounded-full bg-edua-navy-soft px-3 py-1 text-xs font-bold text-edua-navy">
          Total: {rows.length} siswa
        </span>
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

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">Tambah Siswa Baru</h2>
          <input
            required
            placeholder="Nama lengkap siswa *"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            placeholder="NIS (kosongkan = otomatis)"
            value={form.nis}
            onChange={(e) => setForm({ ...form, nis: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="No. HP Siswa"
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="No. WA Wali"
              value={form.telepon_wali}
              onChange={(e) => setForm({ ...form, telepon_wali: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Asal Sekolah"
              value={form.asal_sekolah}
              onChange={(e) => setForm({ ...form, asal_sekolah: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Kelas (mis. 9 SMP)"
              value={form.jenjang_kelas}
              onChange={(e) => setForm({ ...form, jenjang_kelas: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Siswa
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Cari nama, NIS, sekolah..."
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  load(e.target.value, statusFilter);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                load(q, e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="cuti">Cuti</option>
              <option value="alumni">Alumni</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Siswa</th>
                  <th className="px-4 py-3">Kontak / Wali</th>
                  <th className="px-4 py-3">Kode Wali</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                      Belum ada data siswa. Tambahkan siswa pertama atau konversi dari Leads Pipeline!
                    </td>
                  </tr>
                ) : (
                  rows.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{s.nama_lengkap}</div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {s.nis} {s.jenjang_kelas ? `• ${s.jenjang_kelas}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <div>{s.telepon || '-'}</div>
                        <div className="text-[11px]">{s.asal_sekolah || ''}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-edua-navy dark:text-blue-300">
                        {s.kode_akses_wali || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={s.status}
                          onChange={(e) => handleStatus(s.id, e.target.value as Siswa['status'])}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold outline-none ${STATUS_BADGE[s.status]}`}
                        >
                          <option value="aktif">Aktif</option>
                          <option value="cuti">Cuti</option>
                          <option value="alumni">Alumni</option>
                          <option value="nonaktif">Nonaktif</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDelete(s.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
