import { useEffect, useState, type FormEvent } from 'react';
import {
  Globe, ClipboardCheck, Plus, CheckCircle2, AlertCircle, Building2, RefreshCw, Search,
  Settings, Eye, EyeOff, Copy, Save, CreditCard,
} from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface ExamResultRow {
  id: number;
  external_session_id: number | null;
  session_name: string | null;
  nomor_induk: string;
  nama_lengkap: string;
  email: string | null;
  raw_listening: number;
  raw_structure: number;
  raw_reading: number;
  skala_listening: number;
  skala_structure: number;
  skala_reading: number;
  total_skor_toefl: number;
  level_cefr: string | null;
  submitted_at: string | null;
  created_at: string;
}

interface ExamSessionOption {
  sesi_id: number;
  nama_sesi: string | null;
}

interface CabangRow {
  id: number;
  kode: string;
  nama: string;
  alamat: string | null;
  telepon: string | null;
}

interface OnlinePaymentRow {
  id: number;
  order_id: string;
  nama_pembayar: string;
  email: string | null;
  telepon: string | null;
  nama_paket: string | null;
  nominal: number;
  metode_pembayaran: string | null;
  status: 'pending' | 'paid' | 'expired' | 'failed' | 'refunded';
  provider: string;
  paid_at: string | null;
  created_at: string;
}

const PAY_STATUS_STYLE: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  expired: 'bg-slate-100 text-slate-600',
  failed: 'bg-edua-red-soft text-edua-red',
  refunded: 'bg-edua-navy-soft text-edua-navy',
};

const PAY_STATUS_LABEL: Record<string, string> = {
  paid: 'Lunas',
  pending: 'Pending',
  expired: 'Expired',
  failed: 'Gagal',
  refunded: 'Refund',
};

export function EcosystemPage() {
  const [tab, setTab] = useState<'exam' | 'landing' | 'cabang'>('exam');
  const [results, setResults] = useState<ExamResultRow[]>([]);
  const [examSessions, setExamSessions] = useState<ExamSessionOption[]>([]);
  const [examQuery, setExamQuery] = useState('');
  const [examSesiFilter, setExamSesiFilter] = useState('');
  const [syncing, setSyncing] = useState(false);

  // Panel Konfigurasi API EduA Exam
  const [showConfig, setShowConfig] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [examConfig, setExamConfig] = useState({
    apiKey: '',
    examBaseUrl: 'http://localhost:5002',
    webhookEndpoint: 'http://localhost:5001/api/integration/exam-results',
  });

  const [cabang, setCabang] = useState<CabangRow[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [cabangForm, setCabangForm] = useState({ kode: '', nama: '', alamat: '', telepon: '' });

  // State Company Profile & Pembayaran Online
  const [payments, setPayments] = useState<OnlinePaymentRow[]>([]);
  const [paySummary, setPaySummary] = useState({ totalLunas: 0, totalPending: 0, countLunas: 0, countPending: 0 });
  const [payQuery, setPayQuery] = useState('');
  const [payStatus, setPayStatus] = useState('');
  const [syncingPay, setSyncingPay] = useState(false);
  const [showLandingConfig, setShowLandingConfig] = useState(false);
  const [showLandingKey, setShowLandingKey] = useState(false);
  const [savingLandingConfig, setSavingLandingConfig] = useState(false);
  const [landingConfig, setLandingConfig] = useState({
    apiKey: '',
    landingBaseUrl: 'http://localhost:5003',
    webhookEndpoint: 'http://localhost:5001/api/integration/landing-payments',
    catalogEndpoint: 'http://localhost:5001/api/public/landing-config',
  });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const loadExamResults = async (q = examQuery, sesiId = examSesiFilter) => {
    const params: Record<string, string> = {};
    if (q.trim()) params.q = q.trim();
    if (sesiId) params.sesi_id = sesiId;
    const r = await api.get('/admin/exam-results', { params });
    setResults(r.data.results || []);
    setExamSessions(r.data.sessions || []);
  };

  const loadExamConfig = async () => {
    const r = await api.get('/admin/exam-integration/config');
    setExamConfig({
      apiKey: r.data.apiKey || '',
      examBaseUrl: r.data.examBaseUrl || 'http://localhost:5002',
      webhookEndpoint: r.data.webhookEndpoint || 'http://localhost:5001/api/integration/exam-results',
    });
  };

  const loadCabang = async () => {
    const c = await api.get('/cabang');
    setCabang(c.data.cabang || []);
  };

  const loadPayments = async (q = payQuery, status = payStatus) => {
    const params: Record<string, string> = {};
    if (q.trim()) params.q = q.trim();
    if (status) params.status = status;
    const r = await api.get('/admin/landing-payments', { params });
    setPayments(r.data.payments || []);
    setPaySummary(r.data.summary || { totalLunas: 0, totalPending: 0, countLunas: 0, countPending: 0 });
  };

  const loadLandingConfig = async () => {
    const r = await api.get('/admin/landing-integration/config');
    setLandingConfig({
      apiKey: r.data.apiKey || '',
      landingBaseUrl: r.data.landingBaseUrl || 'http://localhost:5003',
      webhookEndpoint: r.data.webhookEndpoint || 'http://localhost:5001/api/integration/landing-payments',
      catalogEndpoint: r.data.catalogEndpoint || 'http://localhost:5001/api/public/landing-config',
    });
  };

  useEffect(() => {
    Promise.all([loadExamResults(), loadExamConfig(), loadPayments(), loadLandingConfig(), loadCabang()]).catch(() => {
      notify('err', 'Gagal memuat data integrasi & cabang.');
    });
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadPayments(payQuery, payStatus).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [payQuery, payStatus]);

  const handleSaveLandingConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSavingLandingConfig(true);
    try {
      const res = await api.post('/admin/landing-integration/config', {
        apiKey: landingConfig.apiKey,
        landingBaseUrl: landingConfig.landingBaseUrl,
      });
      setLandingConfig({
        apiKey: res.data.apiKey || '',
        landingBaseUrl: res.data.landingBaseUrl || 'http://localhost:5003',
        webhookEndpoint: res.data.webhookEndpoint || landingConfig.webhookEndpoint,
        catalogEndpoint: res.data.catalogEndpoint || landingConfig.catalogEndpoint,
      });
      notify('ok', res.data.message || 'Konfigurasi Company Profile berhasil disimpan.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menyimpan konfigurasi Company Profile.';
      notify('err', msg);
    } finally {
      setSavingLandingConfig(false);
    }
  };

  const handleSyncPayments = async () => {
    setSyncingPay(true);
    try {
      const res = await api.post('/admin/landing-payments/sync');
      notify('ok', res.data.message || 'Sinkronisasi pembayaran berhasil.');
      await loadPayments();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal sinkronisasi pembayaran dari Company Profile.';
      notify('err', msg);
    } finally {
      setSyncingPay(false);
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify('ok', `${label} disalin ke clipboard.`);
    } catch {
      notify('err', `Gagal menyalin ${label}.`);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      loadExamResults(examQuery, examSesiFilter).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [examQuery, examSesiFilter]);

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await api.post('/admin/exam-integration/config', {
        apiKey: examConfig.apiKey,
        examBaseUrl: examConfig.examBaseUrl,
      });
      setExamConfig({
        apiKey: res.data.apiKey || '',
        examBaseUrl: res.data.examBaseUrl || 'http://localhost:5002',
        webhookEndpoint: res.data.webhookEndpoint || examConfig.webhookEndpoint,
      });
      notify('ok', res.data.message || 'Konfigurasi koneksi berhasil disimpan.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menyimpan konfigurasi API.';
      notify('err', msg);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(examConfig.webhookEndpoint);
      notify('ok', 'URL Webhook disalin ke clipboard.');
    } catch {
      notify('err', 'Gagal menyalin URL Webhook.');
    }
  };

  const handleSyncExam = async () => {
    setSyncing(true);
    try {
      const res = await api.post('/admin/exam-results/sync');
      notify('ok', res.data.message || 'Sinkronisasi berhasil.');
      await loadExamResults();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal sinkronisasi dengan EduA Exam.';
      notify('err', msg);
    } finally {
      setSyncing(false);
    }
  };

  const addCabang = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/cabang', cabangForm);
      notify('ok', res.data.message);
      setCabangForm({ kode: '', nama: '', alamat: '', telepon: '' });
      loadCabang();
    } catch (err: unknown) {
      notify(
        'err',
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Gagal menambah cabang.'
      );
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Globe className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Integrasi & Cabang
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Pantau hasil ujian masuk dari <strong>EduA Exam</strong> dan kelola seluruh cabang lembaga.
        </p>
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

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'exam', label: 'Hasil EduA Exam', icon: ClipboardCheck },
            { id: 'landing', label: 'Company Profile & Pembayaran', icon: CreditCard },
            { id: 'cabang', label: 'Cabang', icon: Building2 },
          ] as const
        ).map((t) => {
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
        <div className="space-y-4">
          {showConfig && (
            <form
              onSubmit={handleSaveConfig}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold">Konfigurasi Koneksi EduA Exam</h2>
                  <p className="text-xs text-slate-500">
                    Perubahan API Key & URL langsung aktif tanpa restart server.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    API Key dari EduA Exam
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      required
                      value={examConfig.apiKey}
                      onChange={(e) => setExamConfig({ ...examConfig, apiKey: e.target.value })}
                      placeholder="Masukkan secret key yang sama dengan EduA Exam"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-10 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey((v) => !v)}
                      title={showApiKey ? 'Sembunyikan' : 'Tampilkan'}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                    >
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Base URL EduA Exam
                  </label>
                  <input
                    type="url"
                    required
                    value={examConfig.examBaseUrl}
                    onChange={(e) => setExamConfig({ ...examConfig, examBaseUrl: e.target.value })}
                    placeholder="http://localhost:5002"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="min-w-[260px] flex-1">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    URL Webhook Penerima (Read-Only)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={examConfig.webhookEndpoint}
                      className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600 outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={handleCopyWebhook}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingConfig}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-edua-navy-dark disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingConfig ? 'Menyimpan...' : 'Simpan Koneksi'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="font-bold uppercase text-slate-500">
                Hasil Ujian EduA Exam ({results.length})
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    value={examQuery}
                    onChange={(e) => setExamQuery(e.target.value)}
                    placeholder="Cari nama / nomor induk..."
                    className="rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <select
                  value={examSesiFilter}
                  onChange={(e) => setExamSesiFilter(e.target.value)}
                  aria-label="Filter Sesi Ujian"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Semua Sesi</option>
                  {examSessions.map((s) => (
                    <option key={s.sesi_id} value={String(s.sesi_id)}>
                      {s.nama_sesi || `Sesi ${s.sesi_id}`}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowConfig((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    showConfig
                      ? 'border-edua-navy bg-edua-navy-soft text-edua-navy'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" />
                  Konfigurasi API
                </button>

                <button
                  type="button"
                  onClick={handleSyncExam}
                  disabled={syncing}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3 py-1.5 text-xs font-bold text-white transition hover:bg-edua-navy-dark disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Menyinkronkan...' : 'Sync Ulang'}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 uppercase text-slate-400 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">Peserta</th>
                    <th className="px-4 py-2.5">Sesi</th>
                    <th className="px-4 py-2.5 text-center">Mentah (L/S/R)</th>
                    <th className="px-4 py-2.5 text-center">Skala (L/S/R)</th>
                    <th className="px-4 py-2.5 text-center">Total TOEFL</th>
                    <th className="px-4 py-2.5 text-center">CEFR</th>
                    <th className="px-4 py-2.5 text-right">Submit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                        Belum ada hasil ujian dari EduA Exam. Klik <strong>Sync Ulang</strong> atau kirim via webhook.
                      </td>
                    </tr>
                  ) : (
                    results.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3">
                          <div className="text-sm font-bold">{r.nama_lengkap}</div>
                          <div className="text-[11px] text-slate-400">
                            {r.nomor_induk} {r.email ? `• ${r.email}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {r.session_name || (r.external_session_id ? `Sesi ${r.external_session_id}` : '-')}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-slate-500">
                          {r.raw_listening} / {r.raw_structure} / {r.raw_reading}
                        </td>
                        <td className="px-4 py-3 text-center font-mono">
                          {r.skala_listening} / {r.skala_structure} / {r.skala_reading}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-sm font-extrabold text-edua-navy dark:text-blue-300">
                          {r.total_skor_toefl}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                            {r.level_cefr || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-500">
                          {formatDateID(r.submitted_at || r.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMPANY PROFILE & PEMBAYARAN ONLINE */}
      {tab === 'landing' && (
        <div className="space-y-4">
          {/* Ringkasan Transaksi Payment Gateway */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-500">Total Pembayaran Online (Lunas)</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatRupiah(paySummary.totalLunas)}
              </div>
              <div className="text-[11px] text-slate-400">{paySummary.countLunas} transaksi berhasil</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-500">Menunggu Pembayaran (Pending)</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-amber-700">
                {formatRupiah(paySummary.totalPending)}
              </div>
              <div className="text-[11px] text-slate-400">{paySummary.countPending} transaksi belum dibayar</div>
            </div>
          </div>

          {showLandingConfig && (
            <form
              onSubmit={handleSaveLandingConfig}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4">
                <h2 className="text-sm font-extrabold">Konfigurasi Koneksi Company Profile & Payment Gateway</h2>
                <p className="text-xs text-slate-500">
                  Perubahan API Key & Base URL langsung aktif tanpa restart server.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    API Key Company Profile
                  </label>
                  <div className="relative">
                    <input
                      type={showLandingKey ? 'text' : 'password'}
                      required
                      value={landingConfig.apiKey}
                      onChange={(e) => setLandingConfig({ ...landingConfig, apiKey: e.target.value })}
                      placeholder="Secret key yang sama dengan web Company Profile"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-10 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLandingKey((v) => !v)}
                      title={showLandingKey ? 'Sembunyikan' : 'Tampilkan'}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                    >
                      {showLandingKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Base URL Company Profile
                  </label>
                  <input
                    type="url"
                    required
                    value={landingConfig.landingBaseUrl}
                    onChange={(e) => setLandingConfig({ ...landingConfig, landingBaseUrl: e.target.value })}
                    placeholder="https://edua.id atau http://localhost:5003"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Webhook Penerima Pembayaran (Read-Only)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={landingConfig.webhookEndpoint}
                      className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600 outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => copyText(landingConfig.webhookEndpoint, 'URL Webhook')}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Endpoint Katalog Program (Read-Only)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={landingConfig.catalogEndpoint}
                      className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600 outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => copyText(landingConfig.catalogEndpoint, 'URL Katalog')}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={savingLandingConfig}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-edua-navy-dark disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingLandingConfig ? 'Menyimpan...' : 'Simpan Koneksi'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="font-bold uppercase text-slate-500">
                Transaksi Pembayaran Web ({payments.length})
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    value={payQuery}
                    onChange={(e) => setPayQuery(e.target.value)}
                    placeholder="Cari order ID / nama / paket..."
                    className="rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <select
                  value={payStatus}
                  onChange={(e) => setPayStatus(e.target.value)}
                  aria-label="Filter Status Pembayaran"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Semua Status</option>
                  <option value="paid">Lunas</option>
                  <option value="pending">Pending</option>
                  <option value="expired">Expired</option>
                  <option value="failed">Gagal</option>
                  <option value="refunded">Refund</option>
                </select>

                <button
                  type="button"
                  onClick={() => setShowLandingConfig((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    showLandingConfig
                      ? 'border-edua-navy bg-edua-navy-soft text-edua-navy'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-edua-navy-soft dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" />
                  Konfigurasi API
                </button>

                <button
                  type="button"
                  onClick={handleSyncPayments}
                  disabled={syncingPay}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3 py-1.5 text-xs font-bold text-white transition hover:bg-edua-navy-dark disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingPay ? 'animate-spin' : ''}`} />
                  {syncingPay ? 'Menyinkronkan...' : 'Sync Ulang'}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 uppercase text-slate-400 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">Order ID</th>
                    <th className="px-4 py-2.5">Pembayar</th>
                    <th className="px-4 py-2.5">Paket</th>
                    <th className="px-4 py-2.5">Metode</th>
                    <th className="px-4 py-2.5 text-right">Nominal</th>
                    <th className="px-4 py-2.5 text-center">Status</th>
                    <th className="px-4 py-2.5 text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                        Belum ada transaksi pembayaran online dari Company Profile. Klik <strong>Sync Ulang</strong> atau kirim via webhook.
                      </td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-mono font-bold text-edua-navy dark:text-blue-300">
                          {p.order_id}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold">{p.nama_pembayar}</div>
                          <div className="text-[11px] text-slate-400">
                            {p.email || p.telepon || '-'}
                          </div>
                        </td>
                        <td className="px-4 py-3">{p.nama_paket || '-'}</td>
                        <td className="px-4 py-3 uppercase text-slate-500">
                          {p.metode_pembayaran || p.provider}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold">
                          {formatRupiah(Number(p.nominal || 0))}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${PAY_STATUS_STYLE[p.status] || ''}`}>
                            {PAY_STATUS_LABEL[p.status] || p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-500">
                          {formatDateID(p.paid_at || p.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CABANG */}
      {tab === 'cabang' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={addCabang}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-sm font-bold">Tambah Cabang Baru</h2>
            <input
              required
              placeholder="Kode (mis. SMG01)"
              value={cabangForm.kode}
              onChange={(e) => setCabangForm({ ...cabangForm, kode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs uppercase dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              required
              placeholder="Nama Cabang *"
              value={cabangForm.nama}
              onChange={(e) => setCabangForm({ ...cabangForm, nama: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="No. WA CS Cabang"
              value={cabangForm.telepon}
              onChange={(e) => setCabangForm({ ...cabangForm, telepon: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Alamat Cabang"
              value={cabangForm.alamat}
              onChange={(e) => setCabangForm({ ...cabangForm, alamat: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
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
                    <td className="px-4 py-3 font-mono text-xs font-bold text-edua-navy dark:text-blue-300">
                      {c.kode}
                    </td>
                    <td className="px-4 py-3 font-semibold">{c.nama}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      <div>{c.telepon || '-'}</div>
                      <div>{c.alamat || ''}</div>
                    </td>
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
