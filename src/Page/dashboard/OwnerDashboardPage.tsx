import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Users, UserCheck, TrendingUp, Wallet, ArrowRight,
  ArrowDownLeft, ArrowUpRight, CalendarDays,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface BranchMetric {
  id: number;
  kode: string;
  nama: string;
  alamat: string | null;
  telepon: string | null;
  siswaAktif: number;
  tutorAktif: number;
  prospekTerbuka: number;
  sesiHariIni: number;
  tunggakan: number;
  pemasukan: number;
  beban: number;
  labaBersih: number;
}

interface OwnerOverviewRes {
  periode: string;
  totals: {
    totalCabang: number;
    siswaAktif: number;
    tutorAktif: number;
    prospekTerbuka: number;
    sesiHariIni: number;
    tunggakan: number;
    pemasukan: number;
    beban: number;
    labaBersih: number;
  };
  branches: BranchMetric[];
}

const PERIODE_LABELS: Record<string, string> = {
  all: 'Semua Waktu',
  month: 'Bulan Ini',
  quarter: 'Kuartal Ini',
  year: 'Tahun Ini',
};

export function OwnerDashboardPage() {
  const [periode, setPeriode] = useState<'all' | 'month' | 'quarter' | 'year'>('month');
  const [data, setData] = useState<OwnerOverviewRes | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get<OwnerOverviewRes>('/dashboard/owner', { params: { periode } })
      .then((r) => setData(r.data))
      .catch(() => setData(null));
  }, [periode]);

  const totals = data?.totals;

  const focusBranch = (branchId: number) => {
    localStorage.setItem('edua_active_branch', String(branchId));
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header + Filter Periode */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-edua-navy-soft px-3 py-0.5 text-[11px] font-bold text-edua-navy dark:bg-slate-800 dark:text-blue-300">
            <Building2 className="h-3.5 w-3.5" /> Ringkasan Eksekutif Owner
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard Keseluruhan Cabang
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Performa gabungan seluruh pusat & cabang • {formatDateID(new Date())}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <CalendarDays className="h-4 w-4 text-edua-navy dark:text-blue-300" />
          <select
            value={periode}
            onChange={(e) => setPeriode(e.target.value as typeof periode)}
            aria-label="Filter Periode"
            className="bg-transparent text-xs font-bold text-slate-700 outline-none dark:text-slate-200"
          >
            <option value="month">Bulan Ini</option>
            <option value="quarter">Kuartal Ini</option>
            <option value="year">Tahun Ini</option>
            <option value="all">Semua Waktu</option>
          </select>
        </div>
      </div>

      {/* KPI Baris Atas dengan sub-teks penyeimbang */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: 'Total Cabang',
            value: totals?.totalCabang ?? 0,
            sub: `${totals?.totalCabang ?? 0} lokasi aktif`,
            icon: Building2,
            cls: 'text-edua-navy bg-edua-navy-soft',
          },
          {
            label: 'Total Siswa Aktif',
            value: totals?.siswaAktif ?? 0,
            sub: 'Terdaftar di semua cabang',
            icon: Users,
            cls: 'text-edua-navy bg-edua-navy-soft',
          },
          {
            label: 'Total Tutor Aktif',
            value: totals?.tutorAktif ?? 0,
            sub: 'Siap terjadwal mengajar',
            icon: UserCheck,
            cls: 'text-edua-navy bg-edua-navy-soft',
          },
          {
            label: 'Total Prospek',
            value: totals?.prospekTerbuka ?? 0,
            sub: 'Menunggu tindak lanjut',
            icon: TrendingUp,
            cls: 'text-emerald-700 bg-emerald-50',
          },
          {
            label: 'Total Tunggakan',
            value: formatRupiah(totals?.tunggakan ?? 0),
            sub: 'Tagihan belum terbayar',
            icon: Wallet,
            cls: 'text-edua-red bg-edua-red-soft',
          },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`rounded-xl p-2 ${c.cls} dark:bg-slate-800`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {c.value}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{c.sub}</div>
            </div>
          );
        })}
      </div>

      {/* 3 Kartu Finansial Seragam — Laba Bersih menjadi fokus utama */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm dark:border-slate-800 dark:border-t-emerald-500 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Pemasukan ({PERIODE_LABELS[periode]})</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ArrowDownLeft className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
            {formatRupiah(totals?.pemasukan ?? 0)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 border-t-4 border-t-edua-red bg-white p-5 shadow-sm dark:border-slate-800 dark:border-t-edua-red dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Beban ({PERIODE_LABELS[periode]})</span>
            <div className="rounded-xl bg-edua-red-soft p-2 text-edua-red dark:bg-red-950/60 dark:text-red-300">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-edua-red dark:text-red-400">
            {formatRupiah(totals?.beban ?? 0)}
          </div>
        </div>

        <div className="rounded-2xl bg-edua-navy p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-200">Laba / (Rugi) Bersih ({PERIODE_LABELS[periode]})</span>
            <div className="rounded-xl bg-white/15 p-2 text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold tabular-nums">
            {formatRupiah(totals?.labaBersih ?? 0)}
          </div>
        </div>
      </div>

      {/* Kartu Perbandingan Per Cabang + Status & Persentase Kontribusi */}
      <div className="grid gap-5 md:grid-cols-2">
        {(data?.branches ?? []).map((b) => {
          const sharePct =
            totals && totals.pemasukan > 0
              ? Math.round((b.pemasukan / totals.pemasukan) * 100)
              : 0;

          return (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-edua-navy/40 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-edua-navy-soft px-2 py-0.5 font-mono text-[10px] font-bold text-edua-navy">
                      {b.kode}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Aktif
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold">{b.nama}</h2>
                </div>
                <button
                  onClick={() => focusBranch(b.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-edua-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-edua-navy-dark"
                >
                  Pantau <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                  <div className="text-[10px] text-slate-400">Siswa</div>
                  <div className="mt-0.5 font-mono text-base font-bold">{b.siswaAktif}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                  <div className="text-[10px] text-slate-400">Tutor</div>
                  <div className="mt-0.5 font-mono text-base font-bold">{b.tutorAktif}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                  <div className="text-[10px] text-slate-400">Prospek</div>
                  <div className="mt-0.5 font-mono text-base font-bold">{b.prospekTerbuka}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                  <div className="text-[10px] text-slate-400">Sesi Hari Ini</div>
                  <div className="mt-0.5 font-mono text-base font-bold">{b.sesiHariIni}</div>
                </div>
              </div>

              {/* Kontribusi pemasukan */}
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-500">Kontribusi pemasukan</span>
                  <span className="font-mono font-bold text-edua-navy dark:text-blue-300">{sharePct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-edua-navy transition-all duration-300" style={{ width: `${sharePct}%` }} />
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Pemasukan</span>
                  <span className="font-mono font-bold text-emerald-700">{formatRupiah(b.pemasukan)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Beban</span>
                  <span className="font-mono font-bold text-edua-red">{formatRupiah(b.beban)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tunggakan</span>
                  <span className="font-mono font-bold text-amber-700">{formatRupiah(b.tunggakan)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 font-bold dark:border-slate-800">
                  <span>Laba Bersih</span>
                  <span className={`font-mono ${b.labaBersih >= 0 ? 'text-edua-navy dark:text-blue-300' : 'text-edua-red'}`}>
                    {formatRupiah(b.labaBersih)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grafik Perbandingan Cabang */}
      {(data?.branches ?? []).length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold">Perbandingan Keuangan Antar Cabang</h2>
            <span className="text-xs font-semibold text-slate-400">{PERIODE_LABELS[periode]}</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.branches ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="kode" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Number(v) / 1000000}jt`} />
                <Tooltip cursor={false} formatter={(val) => formatRupiah(Number(val))} />
                <Bar dataKey="pemasukan" name="Pemasukan" fill="#203989" radius={[6, 6, 0, 0]} />
                <Bar dataKey="beban" name="Beban" fill="#E41A2C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
