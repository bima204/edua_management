import { useEffect, useState, type FormEvent } from 'react';
import { Star, CalendarOff, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID } from '@/lib/format';

interface Holiday { id: number; tanggal: string; nama_libur: string; sumber: string; }
interface Review { id: number; nama_siswa: string | null; nama_tutor: string | null; arah_ulasan: string; rating: number; komentar: string; }

export function ReviewsAndHolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [siswa, setSiswa] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [tutor, setTutor] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [holForm, setHolForm] = useState({ tanggal: '', nama_libur: '', sumber: 'Lembaga' });
  const [revForm, setRevForm] = useState({ siswa_id: '', tutor_id: '', arah_ulasan: 'tutor_ke_siswa', rating: '5', komentar: '' });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    const res = await api.get('/reviews-holidays');
    setHolidays(res.data.holidays || []);
    setReviews(res.data.reviews || []);
    setSiswa(res.data.refs?.siswa || []);
    setTutor(res.data.refs?.tutor || []);
  };

  useEffect(() => { load(); }, []);

  const addHoliday = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/holidays', holForm);
      notify('ok', res.data.message);
      setHolForm({ tanggal: '', nama_libur: '', sumber: 'Lembaga' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah hari libur.');
    }
  };

  const removeHoliday = async (id: number) => {
    await api.delete(`/holidays/${id}`);
    load();
  };

  const addReview = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/reviews', revForm);
      notify('ok', res.data.message);
      setRevForm({ ...revForm, komentar: '' });
      load();
    } catch {
      notify('err', 'Gagal menyimpan ulasan.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Star className="h-6 w-6 text-amber-500" />
          Ulasan Dua Arah & Kalender Hari Libur
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">Evaluasi timbal balik Siswa ↔ Tutor ala Westra & pengelolaan hari libur nasional/lembaga.</p>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Two-Way Reviews */}
        <div className="space-y-4">
          <form onSubmit={addReview} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-sm font-bold"><Star className="h-4 w-4 text-amber-500" /> Tambah Evaluasi Dua Arah</h2>
            <div className="grid grid-cols-2 gap-2">
              <select value={revForm.arah_ulasan} onChange={(e) => setRevForm({ ...revForm, arah_ulasan: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="tutor_ke_siswa">Tutor → Siswa</option>
                <option value="siswa_ke_tutor">Siswa → Tutor</option>
              </select>
              <select value={revForm.rating} onChange={(e) => setRevForm({ ...revForm, rating: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>⭐ {n} / 5</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={revForm.siswa_id} onChange={(e) => setRevForm({ ...revForm, siswa_id: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="">-- Siswa --</option>
                {siswa.map((s) => <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
              </select>
              <select value={revForm.tutor_id} onChange={(e) => setRevForm({ ...revForm, tutor_id: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="">-- Tutor --</option>
                {tutor.map((t) => <option key={t.id} value={t.id}>{t.nama_lengkap}</option>)}
              </select>
            </div>
            <textarea required rows={2} placeholder="Tulis umpan balik evaluasi..." value={revForm.komentar} onChange={(e) => setRevForm({ ...revForm, komentar: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan Ulasan
            </button>
          </form>

          <div className="space-y-2.5">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between font-bold">
                  <span>{r.arah_ulasan === 'tutor_ke_siswa' ? `Tutor ${r.nama_tutor || '-'} → ${r.nama_siswa || '-'}` : `${r.nama_siswa || '-'} → Tutor ${r.nama_tutor || '-'}`}</span>
                  <span className="text-amber-500">{'★'.repeat(r.rating)}</span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{r.komentar}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Holidays */}
        <div className="space-y-4">
          <form onSubmit={addHoliday} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-sm font-bold"><CalendarOff className="h-4 w-4 text-edua-red" /> Tambah Hari Libur</h2>
            <input required type="date" value={holForm.tanggal} onChange={(e) => setHolForm({ ...holForm, tanggal: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            <input required placeholder="Nama Hari Libur *" value={holForm.nama_libur} onChange={(e) => setHolForm({ ...holForm, nama_libur: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-red py-2.5 text-xs font-bold text-white hover:bg-edua-red-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan Hari Libur
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {holidays.map((h) => (
                  <tr key={h.id}>
                    <td className="px-4 py-3 font-mono font-bold text-edua-navy">{formatDateID(h.tanggal)}</td>
                    <td className="px-4 py-3 font-semibold">{h.nama_libur} <span className="text-slate-400">({h.sumber})</span></td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => removeHoliday(h.id)} className="rounded-lg p-1 text-edua-red hover:bg-edua-red-soft"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
