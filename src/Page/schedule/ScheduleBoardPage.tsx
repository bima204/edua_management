import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Plus, Trash2, CheckCircle2, AlertCircle, Repeat, Clock, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { formatDateID, formatRupiah, formatTime24 } from '@/lib/format';

interface Sesi {
  id: number;
  siswa_id: number | null;
  nama_siswa: string | null;
  nama_mapel: string;
  kode_mapel: string;
  nama_tutor_utama: string;
  nama_tutor_aktual: string;
  tutor_utama_id: number;
  tutor_aktual_id: number;
  nama_lokasi: string | null;
  waktu_mulai: string;
  waktu_selesai: string;
  nominal_honor: number;
  status: 'terjadwal' | 'berlangsung' | 'selesai' | 'tidak_hadir' | 'izin' | 'dibatalkan';
  status_pengganti: string | null;
}

interface RefOption { id: number; nama_lengkap?: string; nama?: string; kode?: string; tarif_per_sesi?: number; }

const STATUS_BADGE: Record<Sesi['status'], string> = {
  terjadwal: 'bg-edua-navy-soft text-edua-navy',
  berlangsung: 'bg-amber-50 text-amber-800',
  selesai: 'bg-emerald-50 text-emerald-700',
  tidak_hadir: 'bg-edua-red-soft text-edua-red',
  izin: 'bg-purple-50 text-purple-700',
  dibatalkan: 'bg-slate-100 text-slate-500',
};

export function ScheduleBoardPage() {
  const [rows, setRows] = useState<Sesi[]>([]);
  const [siswa, setSiswa] = useState<RefOption[]>([]);
  const [tutor, setTutor] = useState<RefOption[]>([]);
  const [mapel, setMapel] = useState<RefOption[]>([]);
  const [viewMode, setViewMode] = useState<'all' | 'tutor' | 'lokasi'>('all');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const navigate = useNavigate();

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    siswa_id: '',
    mapel_id: '',
    tutor_utama_id: '',
    nama_lokasi: 'Ruang 1 EduA',
    tanggal: today,
    jam_mulai: '16:00',
    jam_selesai: '17:30',
    nominal_honor: '',
  });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async () => {
    try {
      const res = await api.get('/sesi');
      setRows(res.data.sesi || []);
      setSiswa(res.data.refs?.siswa || []);
      setTutor(res.data.refs?.tutor || []);
      setMapel(res.data.refs?.mapel || []);
    } catch {
      notify('err', 'Gagal memuat jadwal sesi.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/sesi', {
        siswa_id: form.siswa_id ? Number(form.siswa_id) : null,
        mapel_id: Number(form.mapel_id),
        tutor_utama_id: Number(form.tutor_utama_id),
        nama_lokasi: form.nama_lokasi,
        waktu_mulai: `${form.tanggal} ${form.jam_mulai}:00`,
        waktu_selesai: `${form.tanggal} ${form.jam_selesai}:00`,
        nominal_honor: form.nominal_honor ? Number(form.nominal_honor) : undefined,
      });
      notify('ok', res.data.message);
      setForm({ ...form, nominal_honor: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menjadwalkan sesi.');
    }
  };

  const handleStatus = async (id: number, status: Sesi['status']) => {
    try {
      await api.patch(`/sesi/${id}/status`, { status });
      load();
    } catch {
      notify('err', 'Gagal mengubah status sesi.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/sesi/${id}`);
      notify('ok', 'Sesi dihapus.');
      load();
    } catch {
      notify('err', 'Gagal menghapus sesi.');
    }
  };

  const grouped: Record<string, Sesi[]> =
    viewMode === 'all'
      ? { 'Semua Jadwal': rows }
      : rows.reduce<Record<string, Sesi[]>>((acc, s) => {
          const key = viewMode === 'tutor' ? s.nama_tutor_aktual : s.nama_lokasi || 'Tanpa Lokasi';
          if (!acc[key]) acc[key] = [];
          acc[key].push(s);
          return acc;
        }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Calendar className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Schedule Board
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Penjadwalan anti-bentrok tutor dengan pengalihan otomatis ke <strong>Substitute Tutor</strong>.
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          {([
            ['all', 'Semua'],
            ['tutor', 'Per Tutor'],
            ['lokasi', 'Per Ruang'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setViewMode(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === key ? 'bg-edua-navy text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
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

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">Jadwalkan Sesi Baru</h2>

          <select
            required
            value={form.mapel_id}
            onChange={(e) => setForm({ ...form, mapel_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Mata Pelajaran * --</option>
            {mapel.map((m) => (
              <option key={m.id} value={m.id}>{m.kode} - {m.nama}</option>
            ))}
          </select>

          <select
            required
            value={form.tutor_utama_id}
            onChange={(e) => {
              const selected = tutor.find((t) => String(t.id) === e.target.value);
              setForm({
                ...form,
                tutor_utama_id: e.target.value,
                nominal_honor: selected?.tarif_per_sesi ? String(selected.tarif_per_sesi) : form.nominal_honor,
              });
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Tutor Utama * --</option>
            {tutor.map((t) => (
              <option key={t.id} value={t.id}>{t.nama_lengkap} ({formatRupiah(t.tarif_per_sesi)})</option>
            ))}
          </select>

          <select
            value={form.siswa_id}
            onChange={(e) => setForm({ ...form, siswa_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Siswa (Opsional) --</option>
            {siswa.map((s) => (
              <option key={s.id} value={s.id}>{s.nama_lengkap}</option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-2">
            <input
              type="date"
              required
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              className="col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="time"
              required
              value={form.jam_mulai}
              onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="time"
              required
              value={form.jam_selesai}
              onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Ruang"
              value={form.nama_lokasi}
              onChange={(e) => setForm({ ...form, nama_lokasi: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <input
            type="number"
            min={0}
            placeholder="Honor Sesi (Rp, otomatis ikut tarif tutor)"
            value={form.nominal_honor}
            onChange={(e) => setForm({ ...form, nominal_honor: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />

          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Simpan Jadwal
          </button>
        </form>

        <div className="space-y-4 lg:col-span-2">
          {Object.entries(grouped).map(([groupTitle, items]) => (
            <div key={groupTitle} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                {groupTitle} ({items.length})
              </div>
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-slate-400">
                  Belum ada jadwal sesi. Tambahkan jadwal di form sebelah kiri!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((s) => {
                    const isReplaced = s.tutor_utama_id !== s.tutor_aktual_id;
                    return (
                      <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">{s.nama_mapel}</span>
                            {s.nama_siswa && <span className="text-xs text-slate-500">• {s.nama_siswa}</span>}
                            {isReplaced && (
                              <span className="rounded-full bg-edua-red-soft px-2 py-0.5 text-[10px] font-bold text-edua-red">
                                Digantikan
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Clock className="h-3 w-3" />
                              {formatDateID(s.waktu_mulai)} {formatTime24(s.waktu_mulai)}–{formatTime24(s.waktu_selesai)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {s.nama_lokasi || '-'}
                            </span>
                            <span>
                              Tutor:{' '}
                              <strong className="text-slate-700 dark:text-slate-200">{s.nama_tutor_aktual}</strong>
                              {isReplaced && <span className="text-slate-400"> (awal: {s.nama_tutor_utama})</span>}
                            </span>
                            <span className="font-mono font-semibold text-edua-navy dark:text-blue-300">
                              {formatRupiah(s.nominal_honor)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={s.status}
                            onChange={(e) => handleStatus(s.id, e.target.value as Sesi['status'])}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold outline-none ${STATUS_BADGE[s.status]}`}
                          >
                            <option value="terjadwal">Terjadwal</option>
                            <option value="berlangsung">Berlangsung</option>
                            <option value="selesai">Selesai</option>
                            <option value="tidak_hadir">Tidak Hadir</option>
                            <option value="izin">Izin</option>
                            <option value="dibatalkan">Batal</option>
                          </select>
                          <button
                            onClick={() => navigate('/substitutes')}
                            title="Ajukan Pengganti / Alihkan Honor"
                            className="rounded-lg bg-edua-navy-soft p-1.5 text-edua-navy hover:bg-edua-navy hover:text-white"
                          >
                            <Repeat className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(s.id)} className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
