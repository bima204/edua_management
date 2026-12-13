import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Calendar, CreditCard, AlertCircle, ArrowLeft, Search } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah, formatTime24 } from '@/lib/format';

interface PortalData {
  siswa: { id: number; nis: string; nama_lengkap: string; asal_sekolah: string | null; jenjang_kelas: string | null; status: string };
  sesi: Array<{ id: number; waktu_mulai: string; waktu_selesai: string; status: string; catatan: string | null; nama_mapel: string; nama_tutor: string }>;
  tagihan: Array<{ id: number; nomor_tagihan: string; total_tagihan: number; total_dibayar: number; jatuh_tempo: string; status: string }>;
}

export function StudentPortalPage() {
  const [code, setCode] = useState('');
  const [data, setData] = useState<PortalData | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post<PortalData>('/public/portal', { kode_akses: code });
      setData(res.data);
    } catch (err: unknown) {
      setData(null);
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal membuka portal.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo-edua.jpeg"
              alt="EduA"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200"
            />
            <div>
              <h1 className="text-lg font-extrabold text-edua-navy dark:text-white">
                Portal Mandiri Siswa & Wali
              </h1>
              <p className="text-xs text-slate-500">Pantau jadwal, jurnal belajar, & tagihan dengan 6 digit kode akses.</p>
            </div>
          </div>
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-edua-navy">
            <ArrowLeft className="h-3.5 w-3.5" /> Login Staf
          </Link>
        </div>

        <form onSubmit={lookup} className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <input
            required
            maxLength={6}
            inputMode="numeric"
            placeholder="Masukkan 6 digit kode akses wali..."
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="w-full rounded-xl bg-slate-50 px-4 py-2.5 font-mono text-base font-bold tracking-widest outline-none focus:ring-2 focus:ring-edua-navy dark:bg-slate-800"
          />
          <button
            disabled={busy}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-edua-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-edua-navy-dark disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {busy ? '...' : 'Cek'}
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-edua-red-soft px-4 py-3 text-xs font-semibold text-edua-red">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {data && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-edua-navy p-5 text-white">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/15 p-3">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-lg font-extrabold">{data.siswa.nama_lengkap}</div>
                  <div className="text-xs text-blue-100">
                    NIS: <span className="font-mono">{data.siswa.nis}</span>
                    {data.siswa.jenjang_kelas ? ` • ${data.siswa.jenjang_kelas}` : ''}
                    {data.siswa.asal_sekolah ? ` • ${data.siswa.asal_sekolah}` : ''}
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold uppercase text-emerald-200">
                {data.siswa.status}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
                <Calendar className="h-4 w-4 text-edua-navy" /> Jadwal & Catatan Belajar ({data.sesi.length})
              </h2>
              {data.sesi.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada sesi tercatat.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.sesi.map((s) => (
                    <div key={s.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">{s.nama_mapel} — Tutor {s.nama_tutor}</span>
                        <span className="font-mono text-slate-500">
                          {formatDateID(s.waktu_mulai)} {formatTime24(s.waktu_mulai)}–{formatTime24(s.waktu_selesai)}
                        </span>
                      </div>
                      {s.catatan && <p className="mt-1.5 text-slate-600 dark:text-slate-300">Catatan: {s.catatan}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
                <CreditCard className="h-4 w-4 text-edua-navy" /> Riwayat Tagihan ({data.tagihan.length})
              </h2>
              {data.tagihan.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada tagihan.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
                  {data.tagihan.map((t) => (
                    <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div>
                        <div className="font-mono font-bold">{t.nomor_tagihan}</div>
                        <div className="text-slate-400">JT {formatDateID(t.jatuh_tempo)}</div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="font-bold">{formatRupiah(t.total_tagihan)}</div>
                        <div className={`text-[10px] font-bold uppercase ${t.status === 'lunas' ? 'text-emerald-600' : 'text-edua-red'}`}>
                          {t.status.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
