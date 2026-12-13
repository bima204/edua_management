import { useEffect, useState, type FormEvent } from 'react';
import { UserCheck, Plus, Search, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';
import { formatRupiah } from '@/lib/format';

interface Tutor {
  id: number;
  nip: string;
  nama_lengkap: string;
  telepon: string | null;
  email: string | null;
  status_kepegawaian: 'tetap' | 'kontrak' | 'tidak_tetap';
  tarif_per_sesi: number;
  status_aktif: number;
}

const EMP_LABEL: Record<Tutor['status_kepegawaian'], string> = {
  tetap: 'Tetap',
  kontrak: 'Kontrak',
  tidak_tetap: 'Tidak Tetap',
};

export function TutorsPage() {
  const [rows, setRows] = useState<Tutor[]>([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState({
    nama_lengkap: '',
    nip: '',
    telepon: '',
    email: '',
    status_kepegawaian: 'tidak_tetap',
    tarif_per_sesi: '75000',
  });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async (search = q) => {
    try {
      const res = await api.get('/tutor', { params: { q: search } });
      setRows(res.data.tutor || []);
    } catch {
      notify('err', 'Gagal memuat data tutor.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/tutor', form);
      notify('ok', res.data.message);
      setForm({ nama_lengkap: '', nip: '', telepon: '', email: '', status_kepegawaian: 'tidak_tetap', tarif_per_sesi: '75000' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah tutor.');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await api.patch(`/tutor/${id}/toggle`);
      load();
    } catch {
      notify('err', 'Gagal mengubah status tutor.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await api.delete(`/tutor/${id}`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menghapus tutor.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <UserCheck className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Direktori Tutor
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Status kepegawaian otomatis menentukan akun beban di akuntansi (Tetap vs Tidak Tetap).
          </p>
        </div>
        <span className="rounded-full bg-edua-navy-soft px-3 py-1 text-xs font-bold text-edua-navy">
          Total: {rows.length} tutor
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
          <h2 className="text-sm font-bold">Tambah Tutor Baru</h2>
          <input
            required
            placeholder="Nama lengkap tutor *"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            placeholder="NIP (kosongkan = otomatis)"
            value={form.nip}
            onChange={(e) => setForm({ ...form, nip: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="No. WhatsApp"
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <select
            value={form.status_kepegawaian}
            onChange={(e) => setForm({ ...form, status_kepegawaian: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="tetap">Karyawan / Tutor Tetap</option>
            <option value="kontrak">Tutor Kontrak</option>
            <option value="tidak_tetap">Tutor Tidak Tetap / Freelance</option>
          </select>
          <input
            type="number"
            min={0}
            required
            placeholder="Tarif per Sesi (Rp)"
            value={form.tarif_per_sesi}
            onChange={(e) => setForm({ ...form, tarif_per_sesi: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Tutor
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Cari nama, NIP, email..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                load(e.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Tutor</th>
                  <th className="px-4 py-3">Status Kerja</th>
                  <th className="px-4 py-3">Tarif / Sesi</th>
                  <th className="px-4 py-3">Aktif</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                      Belum ada data tutor. Tambahkan minimal 2 tutor untuk mencoba alur Substitute Tutor!
                    </td>
                  </tr>
                ) : (
                  rows.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{t.nama_lengkap}</div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {t.nip} {t.telepon ? `• ${t.telepon}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="rounded-md bg-edua-navy-soft px-2 py-0.5 font-semibold text-edua-navy">
                          {EMP_LABEL[t.status_kepegawaian]}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums">
                        {formatRupiah(t.tarif_per_sesi)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggle(t.id)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            t.status_aktif ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {t.status_aktif ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDelete(t.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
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
