import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatTime24 } from '@/lib/format';

interface SesiJurnal {
  id: number;
  waktu_mulai: string;
  waktu_selesai: string;
  status: string;
  catatan: string | null;
  nama_mapel: string;
  nama_siswa: string | null;
  nama_tutor: string;
}

export function TeachingJournalPage() {
  const [rows, setRows] = useState<SesiJurnal[]>([]);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    try {
      const res = await api.get('/jurnal-mengajar');
      const list: SesiJurnal[] = res.data.sesi || [];
      setRows(list);
      const d: Record<number, string> = {};
      for (const s of list) d[s.id] = s.catatan || '';
      setDrafts(d);
    } catch {
      notify('err', 'Gagal memuat daftar jurnal mengajar.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (id: number, tandai_selesai: boolean) => {
    try {
      const res = await api.put(`/jurnal-mengajar/${id}`, {
        catatan: drafts[id] || '',
        tandai_selesai,
      });
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menyimpan jurnal.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <BookOpen className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Jurnal Mengajar Digital
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Catat topik bahasan, tingkat penyerapan siswa, dan evaluasi kuis sebelum menandai sesi <strong>Selesai</strong>.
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

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
          Belum ada sesi kelas. Buat jadwal di <strong>Schedule Board</strong> terlebih dahulu!
        </div>
      ) : (
        <div className="grid gap-4">
          {rows.map((s) => (
            <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold">
                    {s.nama_mapel} {s.nama_siswa ? `• ${s.nama_siswa}` : ''}
                  </div>
                  <div className="text-xs text-slate-500">
                    <span className="font-mono">{formatDateID(s.waktu_mulai)} {formatTime24(s.waktu_mulai)}–{formatTime24(s.waktu_selesai)}</span> • Tutor: <strong>{s.nama_tutor}</strong>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${s.status === 'selesai' ? 'bg-emerald-50 text-emerald-700' : 'bg-edua-navy-soft text-edua-navy'}`}>
                  {s.status}
                </span>
              </div>

              <textarea
                rows={2}
                placeholder="Topik materi, tingkat pemahaman siswa, & catatan kuis..."
                value={drafts[s.id] ?? ''}
                onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
              />

              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <button
                  onClick={() => save(s.id, false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                >
                  <Save className="h-3.5 w-3.5" /> Simpan Catatan
                </button>
                <button
                  onClick={() => save(s.id, true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Simpan & Tandai Selesai
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
