import { useEffect, useState, type FormEvent } from 'react';
import {
  Globe, KeyRound, ClipboardCheck, Plus, Trash2, Copy, CheckCircle2, AlertCircle, Building2,
} from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID } from '@/lib/format';

interface ApiKeyRow { id: number; nama_integrasi: string; layanan: string; api_key: string; terakhir_dipakai: string | null; }
interface ExamResultRow {
  id: number; nama_peserta: string; email_peserta: string | null; nama_ujian: string;
  skor_listening: number | null; skor_structure: number | null; skor_reading: number | null;
  skor_total: number; level_cefr: string | null; diterima_pada: string; nis: string | null;
}
interface CabangRow { id: number; kode: string; nama: string; alamat: string | null; telepon: string | null; }

export function EcosystemPage() {
  const [tab, setTab] = useState<'exam' | 'landing' | 'keys' | 'cabang'>('exam');
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [results, setResults] = useState<ExamResultRow[]>([]);
  const [cabang, setCabang] = useState<CabangRow[]>([]);
  const [landingPreview, setLandingPreview] = useState<unknown>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [keyForm, setKeyForm] = useState({ nama_integrasi: '', layanan: 'edua_exam' });
  const [cabangForm, setCabangForm] = useState({ kode: '', nama: '', alamat: '', telepon: '' });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = async () => {
    try {
      const [k, r, c, l] = await Promise.all([
        api.get('/integrasi/api-keys'),
        api.get('/integrasi/exam/results'),
        api.get('/cabang'),
        api.get('/public/landing-config'),
      ]);
      setKeys(k.data.keys || []);
      setResults(r.data.results || []);
      setCabang(c.data.cabang || []);
      setLandingPreview(l.data);
    } catch {
      notify('err', 'Gagal memuat data ekosistem.');
    }
  };

  useEffect(() => { loadAll(); }, []);

  const addKey = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/integrasi/api-keys', keyForm);
      notify('ok', res.data.message);
      setKeyForm({ nama_integrasi: '', layanan: 'edua_exam' });
      loadAll();
    } catch {
      notify('err', 'Gagal membuat API Key.');
    }
  };

  const removeKey = async (id: number) => {
    await api.delete(`/integrasi/api-keys/${id}`);
    notify('ok', 'API Key dihapus.');
    loadAll();
  };

  const addCabang = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/cabang', cabangForm);
      notify('ok', res.data.message);
      setCabangForm({ kode: '', nama: '', alamat: '', telepon: '' });
      loadAll();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah cabang.');
    }
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    notify('ok', 'Disalin ke clipboard!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Globe className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Integrasi Ekosistem & Cabang
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Hubungkan pusat kendali ini dengan <strong>Landing Page EduA</strong>, <strong>EduA Exam</strong>, dan seluruh cabang.
        </p>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {([
          { id: 'exam', label: 'Hasil EduA Exam', icon: ClipboardCheck },
          { id: 'landing', label: 'Config Landing Page', icon: Globe },
          { id: 'keys', label: 'Kunci Integrasi', icon: KeyRound },
          { id: 'cabang', label: 'Cabang', icon: Building2 },
        ] as const).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-edua-navy text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: HASIL EDUA EXAM */}
      {tab === 'exam' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <span className="font-bold uppercase text-slate-500">Hasil Ujian Masuk dari EduA Exam ({results.length})</span>
            <code className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-edua-navy dark:bg-slate-900 dark:text-blue-300">
              POST /api/integrasi/exam/results
            </code>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 uppercase text-slate-400 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5">Peserta</th>
                <th className="px-4 py-2.5">Ujian</th>
                <th className="px-4 py-2.5 text-center">L / S / R</th>
                <th className="px-4 py-2.5 text-center">Skor Total</th>
                <th className="px-4 py-2.5 text-center">CEFR</th>
                <th className="px-4 py-2.5 text-right">Diterima</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Belum ada hasil ujian yang dikirim dari EduA Exam.
                  </td>
                </tr>
              ) : (
                results.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-sm">{r.nama_peserta}</div>
                      <div className="text-[11px] text-slate-400">{r.email_peserta || '-'} {r.nis ? `• NIS: ${r.nis}` : ''}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{r.nama_ujian}</td>
                    <td className="px-4 py-3 text-center font-mono">{r.skor_listening ?? '-'} / {r.skor_structure ?? '-'} / {r.skor_reading ?? '-'}</td>
                    <td className="px-4 py-3 text-center font-mono text-sm font-extrabold text-edua-navy dark:text-blue-300">{r.skor_total}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">{r.level_cefr || '-'}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-500">{formatDateID(r.diterima_pada)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: LANDING PAGE CONFIG */}
      {tab === 'landing' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">Endpoint Konfigurasi Landing Page</h2>
              <p className="text-xs text-slate-500">Data ini otomatis tersinkron ke Company Profile EduA (brand, cabang, program, mapel, & paket).</p>
            </div>
            <button
              onClick={() => copy(`${window.location.origin}/api/public/landing-config`)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3 py-1.5 text-xs font-bold text-white"
            >
              <Copy className="h-3.5 w-3.5" /> Salin URL Endpoint
            </button>
          </div>
          <pre className="max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-emerald-300">
            {JSON.stringify(landingPreview, null, 2)}
          </pre>
        </div>
      )}

      {/* TAB 3: API KEYS */}
      {tab === 'keys' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={addKey} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Buat Kunci Integrasi Baru</h2>
            <input required placeholder="Nama (mis. EduA Exam Produksi)" value={keyForm.nama_integrasi} onChange={(e) => setKeyForm({ ...keyForm, nama_integrasi: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <select value={keyForm.layanan} onChange={(e) => setKeyForm({ ...keyForm, layanan: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
              <option value="edua_exam">EduA Exam</option>
              <option value="landing_page">Landing Page EduA</option>
              <option value="lainnya">Lainnya</option>
            </select>
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5" /> Generate Kunci
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {keys.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                Belum ada kunci integrasi.
              </div>
            ) : (
              keys.map((k) => (
                <div key={k.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <div className="font-bold text-sm">{k.nama_integrasi} <span className="ml-1 rounded bg-edua-navy-soft px-2 py-0.5 text-[10px] font-bold uppercase text-edua-navy">{k.layanan}</span></div>
                    <code className="mt-1 block font-mono text-xs text-slate-500">{k.api_key}</code>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => copy(k.api_key)} className="rounded-lg bg-slate-100 p-2 hover:bg-edua-navy-soft dark:bg-slate-800"><Copy className="h-4 w-4" /></button>
                    <button onClick={() => removeKey(k.id)} className="rounded-lg p-2 text-edua-red hover:bg-edua-red-soft"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CABANG */}
      {tab === 'cabang' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={addCabang} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Cabang Baru</h2>
            <input required placeholder="Kode (mis. SMG01)" value={cabangForm.kode} onChange={(e) => setCabangForm({ ...cabangForm, kode: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs uppercase dark:border-slate-700 dark:bg-slate-800" />
            <input required placeholder="Nama Cabang *" value={cabangForm.nama} onChange={(e) => setCabangForm({ ...cabangForm, nama: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input placeholder="No. WA CS Cabang" value={cabangForm.telepon} onChange={(e) => setCabangForm({ ...cabangForm, telepon: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            <input placeholder="Alamat Cabang" value={cabangForm.alamat} onChange={(e) => setCabangForm({ ...cabangForm, alamat: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5" /> Simpan Cabang
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Cabang</th>
                  <th className="px-4 py-3">WA CS / Alamat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cabang.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-edua-navy dark:text-blue-300">{c.kode}</td>
                    <td className="px-4 py-3 font-semibold">{c.nama}</td>
                    <td className="px-4 py-3 text-xs text-slate-500"><div>{c.telepon || '-'}</div><div>{c.alamat || ''}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
