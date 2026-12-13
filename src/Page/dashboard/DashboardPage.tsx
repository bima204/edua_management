import { useEffect, useState } from 'react';
import {
  Users, UserCheck, TrendingUp, Calendar, Repeat, Database, CheckCircle2,
  AlertCircle, BookOpen, Wallet,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface HealthRes {
  status: string;
  database: string;
  mysqlVersion: string;
}

interface DashboardRes {
  kpis: {
    activeStudents: number;
    activeTutors: number;
    openLeads: number;
    todaySessions: number;
    pendingSubstitutes: number;
    activeSubjects: number;
    activePrograms: number;
    activeCoaAccounts: number;
    outstandingAmount: number;
  };
  programs: Array<{ id: number; name: string; default_tutor_fee: number }>;
  cashflow: Array<{ bulan: string; pemasukan: number; beban: number }>;
}

export function DashboardPage() {
  const [health, setHealth] = useState<HealthRes | null>(null);
  const [summary, setSummary] = useState<DashboardRes | null>(null);

  useEffect(() => {
    api.get<HealthRes>('/health').then((r) => setHealth(r.data)).catch(() => setHealth(null));
    api.get<DashboardRes>('/dashboard/summary').then((r) => setSummary(r.data)).catch(() => setSummary(null));
  }, []);

  const kpis = summary?.kpis;
  const cards = [
    { label: 'Siswa Aktif', value: kpis?.activeStudents ?? 0, icon: Users, color: 'text-edua-navy bg-edua-navy-soft' },
    { label: 'Tutor Aktif', value: kpis?.activeTutors ?? 0, icon: UserCheck, color: 'text-edua-navy bg-edua-navy-soft' },
    { label: 'Leads Terbuka', value: kpis?.openLeads ?? 0, icon: TrendingUp, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Sesi Hari Ini', value: kpis?.todaySessions ?? 0, icon: Calendar, color: 'text-edua-navy bg-edua-navy-soft' },
    { label: 'Pengajuan Substitute', value: kpis?.pendingSubstitutes ?? 0, icon: Repeat, color: 'text-edua-red bg-edua-red-soft' },
    { label: 'Tunggakan Aktif', value: formatRupiah(kpis?.outstandingAmount ?? 0), icon: Wallet, color: 'text-amber-800 bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard <span className="text-edua-navy dark:text-blue-400">Edu</span>
            <span className="text-edua-red">A</span>
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Ringkasan operasional & kesehatan database — {formatDateID(new Date())}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
            health
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-red-200 bg-edua-red-soft text-edua-red dark:border-red-800 dark:bg-red-950/50'
          }`}
        >
          {health ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
          <Database className="h-3.5 w-3.5" />
          {health ? `MySQL Connected: ${health.database}` : 'API/MySQL belum aktif (jalankan npm run dev)'}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-edua-navy/30 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`rounded-xl p-2 ${c.color} dark:bg-slate-800`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {c.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Tren Arus Kas (Live MySQL Ledger)</h2>
              <p className="text-xs text-slate-500">Dihitung langsung dari <code className="font-mono">jurnal_umum</code> & <code className="font-mono">detail_jurnal</code></p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              Real-Time
            </span>
          </div>
          <div className="h-64 w-full">
            {(summary?.cashflow ?? []).length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400 dark:border-slate-700">
                Belum ada transaksi jurnal. Catat pembayaran di menu Tagihan atau posting jurnal manual untuk melihat grafik arus kas real-time!
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.cashflow ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Number(v) / 1000000}jt`} />
                  <Tooltip formatter={(val) => formatRupiah(Number(val))} />
                  <Bar dataKey="pemasukan" name="Pemasukan" fill="#203989" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="beban" name="Beban" fill="#E41A2C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-edua-navy dark:text-blue-400" />
            <h2 className="text-base font-bold">Program Belajar (Live MySQL)</h2>
          </div>
          <div className="space-y-2.5">
            {(summary?.programs ?? []).length === 0 ? (
              <p className="text-xs text-slate-400">
                Jalankan <code className="font-mono">npm run dev</code> di root folder untuk memuat data program dari MySQL.
              </p>
            ) : (
              summary?.programs.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <span className="text-sm font-semibold">{p.name}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-edua-navy dark:text-blue-300">
                    {formatRupiah(p.default_tutor_fee)}/sesi
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="mt-5 rounded-xl bg-edua-navy-soft p-3.5 text-xs text-edua-navy dark:bg-slate-800 dark:text-blue-200">
            <div className="font-bold">Pintasan Produktivitas</div>
            <ul className="mt-1.5 space-y-1 text-[11px]">
              <li>• <kbd className="font-mono font-bold">Ctrl + B</kbd> — Buka / tutup sidebar lega</li>
              <li>• <kbd className="font-mono font-bold">Ctrl + K</kbd> — Quick jump ke semua modul</li>
              <li>• Format otomatis: <span className="font-mono">dd/mm/yyyy</span>, 24 jam, <span className="font-mono">Rp</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
