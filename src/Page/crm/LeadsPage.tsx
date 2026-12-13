import { useEffect, useState, type FormEvent } from 'react';
import { TrendingUp, Plus, Trash2, UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';

interface Prospek {
  id: number;
  nama_lengkap: string;
  telepon: string;
  email: string | null;
  minat_mapel: string | null;
  nama_sumber: string | null;
  tahap: 'baru' | 'dihubungi' | 'jadwal_trial' | 'selesai_trial' | 'bergabung' | 'batal';
  siswa_id: number | null;
  catatan: string | null;
}

interface Sumber {
  id: number;
  nama: string;
}

const STAGE_LABELS: Record<Prospek['tahap'], string> = {
  baru: 'Baru',
  dihubungi: 'Dihubungi',
  jadwal_trial: 'Jadwal Trial',
  selesai_trial: 'Selesai Trial',
  bergabung: 'Bergabung',
  batal: 'Batal',
};

const STAGE_BADGE: Record<Prospek['tahap'], string> = {
  baru: 'bg-blue-50 text-edua-navy',
  dihubungi: 'bg-indigo-50 text-indigo-700',
  jadwal_trial: 'bg-amber-50 text-amber-800',
  selesai_trial: 'bg-purple-50 text-purple-700',
  bergabung: 'bg-emerald-50 text-emerald-700',
  batal: 'bg-edua-red-soft text-edua-red',
};

export function LeadsPage() {
  const [rows, setRows] = useState<Prospek[]>([]);
  const [sources, setSources] = useState<Sumber[]>([]);
  const [stats, setStats] = useState({ total: 0, terbuka: 0, bergabung: 0, jadwalTrial: 0 });
  const [filterTahap, setFilterTahap] = useState('terbuka');
  const [form, setForm] = useState({ nama_lengkap: '', telepon: '', email: '', minat_mapel: '', sumber_id: '', catatan: '' });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async (tahap = filterTahap) => {
    try {
      const res = await api.get('/prospek', { params: { tahap } });
      setRows(res.data.prospek || []);
      setSources(res.data.sumber || []);
      if (res.data.stats) setStats(res.data.stats);
    } catch {
      notify('err', 'Gagal memuat data prospek.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/prospek', form);
      notify('ok', res.data.message);
      setForm({ nama_lengkap: '', telepon: '', email: '', minat_mapel: '', sumber_id: '', catatan: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah prospek.');
    }
  };

  const handleStageChange = async (id: number, tahap: Prospek['tahap']) => {
    try {
      await api.patch(`/prospek/${id}/tahap`, { tahap });
      notify('ok', 'Tahap prospek diperbarui.');
      load();
    } catch {
      notify('err', 'Gagal mengubah tahap.');
    }
  };

  const handleConvert = async (id: number) => {
    try {
      const res = await api.post(`/prospek/${id}/convert`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal konversi.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await api.delete(`/prospek/${id}`);
      notify('ok', res.data.message);
      load();
    } catch {
      notify('err', 'Gagal menghapus prospek.');
    }
  };

  const filterTabs = [
    { key: 'terbuka', label: 'Terbuka' },
    { key: 'semua', label: 'Semua' },
    { key: 'baru', label: 'Baru' },
    { key: 'dihubungi', label: 'Dihubungi' },
    { key: 'jadwal_trial', label: 'Trial' },
    { key: 'bergabung', label: 'Bergabung' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <TrendingUp className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Leads Pipeline (CRM)
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Lacak calon siswa dari masuk hingga trial — klik <strong>Jadikan Siswa</strong> untuk konversi otomatis 1 transaksi!
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Prospek', value: stats.total, cls: 'text-slate-900 dark:text-white' },
          { label: 'Masih Terbuka', value: stats.terbuka, cls: 'text-edua-navy dark:text-blue-400' },
          { label: 'Jadwal Trial', value: stats.jadwalTrial, cls: 'text-amber-700' },
          { label: 'Berhasil Bergabung', value: stats.bergabung, cls: 'text-emerald-700' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-semibold text-slate-500">{k.label}</div>
            <div className={`mt-1 font-mono text-2xl font-bold tabular-nums ${k.cls}`}>{k.value}</div>
          </div>
        ))}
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
          <h2 className="text-sm font-bold">Tambah Prospek Baru</h2>
          <input
            required
            placeholder="Nama calon siswa *"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            required
            placeholder="No. WhatsApp / Telepon *"
            value={form.telepon}
            onChange={(e) => setForm({ ...form, telepon: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            placeholder="Minat Mapel (mis. Matematika SMP)"
            value={form.minat_mapel}
            onChange={(e) => setForm({ ...form, minat_mapel: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <select
            value={form.sumber_id}
            onChange={(e) => setForm({ ...form, sumber_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Sumber Prospek --</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>{s.nama}</option>
            ))}
          </select>
          <textarea
            placeholder="Catatan follow-up..."
            rows={2}
            value={form.catatan}
            onChange={(e) => setForm({ ...form, catatan: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Prospek
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          <div className="flex flex-wrap gap-1.5">
            {filterTabs.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  setFilterTahap(t.key);
                  load(t.key);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  filterTahap === t.key
                    ? 'bg-edua-navy text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Calon Siswa</th>
                  <th className="px-4 py-3">Sumber / Minat</th>
                  <th className="px-4 py-3">Tahap</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-400">
                      Tidak ada prospek pada filter ini.
                    </td>
                  </tr>
                ) : (
                  rows.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{p.nama_lengkap}</div>
                        <div className="font-mono text-[11px] text-slate-500">{p.telepon}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-medium">{p.minat_mapel || '-'}</div>
                        <div className="text-[11px] text-slate-400">{p.nama_sumber || 'Tidak diketahui'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={p.tahap}
                          onChange={(e) => handleStageChange(p.id, e.target.value as Prospek['tahap'])}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold outline-none ${STAGE_BADGE[p.tahap]}`}
                        >
                          {Object.entries(STAGE_LABELS).map(([k, lbl]) => (
                            <option key={k} value={k}>{lbl}</option>
                          ))}
                        </select>
                      </td>
                      <td className="space-x-1.5 px-4 py-3 text-right whitespace-nowrap">
                        {!p.siswa_id && p.tahap !== 'batal' && (
                          <button
                            onClick={() => handleConvert(p.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                          >
                            <UserPlus className="h-3.5 w-3.5" /> Jadikan Siswa
                          </button>
                        )}
                        <button onClick={() => handleDelete(p.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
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
