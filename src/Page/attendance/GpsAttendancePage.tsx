import { useEffect, useState, type FormEvent } from 'react';
import { ClipboardCheck, Plus, Trash2, Calendar, Users } from 'lucide-react';
import { api } from '@/services/api';

interface LogItem {
  id: number;
  cabang_id: number;
  nama_cabang: string;
  nama_pegawai: string;
  jabatan: 'tutor' | 'staf' | 'admin';
  tanggal: string;
  status: 'hadir' | 'izin' | 'sakit' | 'alpha';
  jam_masuk: string | null;
  jam_pulang: string | null;
  catatan: string | null;
  nama_pencatat: string | null;
}

interface RekapItem {
  nama_pegawai: string;
  jabatan: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpha: number;
  total: number;
}

interface Summary {
  hadir: number;
  izin: number;
  sakit: number;
  alpha: number;
}

interface TutorRef {
  id: number;
  nama_lengkap: string;
}

const STATUS_STYLE: Record<string, string> = {
  hadir: 'bg-emerald-50 text-emerald-700',
  izin: 'bg-amber-50 text-amber-700',
  sakit: 'bg-edua-navy-soft text-edua-navy',
  alpha: 'bg-edua-red-soft text-edua-red',
};

const STATUS_LABEL: Record<string, string> = {
  hadir: 'Hadir',
  izin: 'Izin',
  sakit: 'Sakit',
  alpha: 'Alpha',
};

const JABATAN_LABEL: Record<string, string> = {
  tutor: 'Tutor',
  staf: 'Staf',
  admin: 'Admin',
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function GpsAttendancePage() {
  const [bulan, setBulan] = useState(() => new Date().toISOString().slice(0, 7));
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [rekap, setRekap] = useState<RekapItem[]>([]);
  const [summary, setSummary] = useState<Summary>({ hadir: 0, izin: 0, sakit: 0, alpha: 0 });
  const [tutors, setTutors] = useState<TutorRef[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    nama_pegawai: '',
    jabatan: 'tutor',
    tanggal: todayIso(),
    status: 'hadir',
    jam_masuk: '08:00',
    jam_pulang: '17:00',
    catatan: '',
  });

  const loadData = async (targetBulan = bulan) => {
    try {
      const res = await api.get('/presensi-staf', { params: { bulan: targetBulan } });
      setLogs(res.data.logs || []);
      setRekap(res.data.rekap || []);
      setSummary(res.data.summary || { hadir: 0, izin: 0, sakit: 0, alpha: 0 });
      setTutors(res.data.refs?.tutors || []);
    } catch {
      setErr('Gagal memuat data presensi staf.');
    }
  };

  useEffect(() => {
    loadData(bulan);
  }, [bulan]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    if (!form.nama_pegawai.trim()) {
      setErr('Nama staf atau tutor wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/presensi-staf', form);
      setMsg(res.data.message || 'Presensi berhasil dicatat.');
      setForm((f) => ({ ...f, nama_pegawai: '', catatan: '' }));
      loadData(bulan);
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menyimpan presensi.';
      setErr(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setErr('');
    try {
      await api.delete(`/presensi-staf/${id}`);
      loadData(bulan);
    } catch {
      setErr('Gagal menghapus catatan presensi.');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <ClipboardCheck className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Presensi & Rekap Staf
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Pencatatan kehadiran harian staf & tutor yang direkap langsung oleh admin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <input
            type="month"
            value={bulan}
            onChange={(e) => setBulan(e.target.value)}
            aria-label="Filter Bulan"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Ringkasan KPI Kehadiran Bulan Ini */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Total Hadir</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
            {summary.hadir}
          </div>
          <div className="text-[11px] text-slate-400">Bulan {bulan}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Izin</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-amber-700">{summary.izin}</div>
          <div className="text-[11px] text-slate-400">Terjadwal & tercatat</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Sakit</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-edua-navy dark:text-blue-300">
            {summary.sakit}
          </div>
          <div className="text-[11px] text-slate-400">Dengan keterangan</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Alpha</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-edua-red dark:text-red-400">
            {summary.alpha}
          </div>
          <div className="text-[11px] text-slate-400">Tanpa keterangan</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form Catat Presensi */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="flex items-center gap-2 text-sm font-extrabold">
            <Plus className="h-4 w-4 text-edua-navy" /> Catat Presensi Baru
          </h2>

          {msg && (
            <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              {msg}
            </div>
          )}
          {err && (
            <div className="rounded-xl bg-edua-red-soft px-3 py-2 text-xs font-semibold text-edua-red">
              {err}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Nama Staf / Tutor *</label>
            <input
              list="daftar-tutor-presensi"
              value={form.nama_pegawai}
              onChange={(e) => setForm({ ...form, nama_pegawai: e.target.value })}
              placeholder="Pilih atau ketik nama"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <datalist id="daftar-tutor-presensi">
              {tutors.map((t) => (
                <option key={t.id} value={t.nama_lengkap} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Jabatan</label>
              <select
                value={form.jabatan}
                onChange={(e) => setForm({ ...form, jabatan: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="tutor">Tutor</option>
                <option value="staf">Staf</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="hadir">Hadir</option>
                <option value="izin">Izin</option>
                <option value="sakit">Sakit</option>
                <option value="alpha">Alpha</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Tanggal</label>
            <input
              type="date"
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Jam Masuk</label>
              <input
                type="time"
                value={form.jam_masuk}
                onChange={(e) => setForm({ ...form, jam_masuk: e.target.value })}
                disabled={form.status !== 'hadir'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none disabled:opacity-50 focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Jam Pulang</label>
              <input
                type="time"
                value={form.jam_pulang}
                onChange={(e) => setForm({ ...form, jam_pulang: e.target.value })}
                disabled={form.status !== 'hadir'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none disabled:opacity-50 focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Catatan (opsional)</label>
            <input
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              placeholder="Mis. Shift pagi / surat izin"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white transition hover:bg-edua-navy-dark disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : '+ Simpan Presensi'}
          </button>
        </form>

        {/* Tabel Rekap Bulanan & Riwayat Harian */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <Users className="h-4 w-4 text-edua-navy" />
              <h2 className="text-sm font-extrabold">Rekap Kehadiran Bulanan ({bulan})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-4 py-2.5">Nama</th>
                    <th className="px-3 py-2.5">Jabatan</th>
                    <th className="px-3 py-2.5 text-center">Hadir</th>
                    <th className="px-3 py-2.5 text-center">Izin</th>
                    <th className="px-3 py-2.5 text-center">Sakit</th>
                    <th className="px-3 py-2.5 text-center">Alpha</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rekap.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                        Belum ada rekap presensi pada bulan ini.
                      </td>
                    </tr>
                  ) : (
                    rekap.map((r) => (
                      <tr key={`${r.nama_pegawai}-${r.jabatan}`}>
                        <td className="px-4 py-2.5 font-semibold">{r.nama_pegawai}</td>
                        <td className="px-3 py-2.5 text-slate-500">{JABATAN_LABEL[r.jabatan] || r.jabatan}</td>
                        <td className="px-3 py-2.5 text-center font-mono font-bold text-emerald-700">{r.hadir}</td>
                        <td className="px-3 py-2.5 text-center font-mono font-bold text-amber-700">{r.izin}</td>
                        <td className="px-3 py-2.5 text-center font-mono font-bold text-edua-navy">{r.sakit}</td>
                        <td className="px-3 py-2.5 text-center font-mono font-bold text-edua-red">{r.alpha}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold">{r.total}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <h2 className="text-sm font-extrabold">Log Kehadiran Harian</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-4 py-2.5">Tanggal</th>
                    <th className="px-4 py-2.5">Nama</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Jam</th>
                    <th className="px-3 py-2.5">Catatan</th>
                    <th className="px-4 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        Belum ada catatan kehadiran harian.
                      </td>
                    </tr>
                  ) : (
                    logs.map((l) => (
                      <tr key={l.id}>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-slate-500">
                          {String(l.tanggal).slice(0, 10)}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold">{l.nama_pegawai}</div>
                          <div className="text-[10px] text-slate-400">
                            {JABATAN_LABEL[l.jabatan] || l.jabatan}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_STYLE[l.status] || ''}`}>
                            {STATUS_LABEL[l.status] || l.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-500">
                          {l.status === 'hadir' && l.jam_masuk
                            ? `${l.jam_masuk}${l.jam_pulang ? ` – ${l.jam_pulang}` : ''}`
                            : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-slate-500">{l.catatan || '—'}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            onClick={() => handleDelete(l.id)}
                            title="Hapus"
                            className="rounded-lg p-1.5 text-edua-red transition hover:bg-edua-red-soft"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
    </div>
  );
}
