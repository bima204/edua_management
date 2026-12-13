import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crown, Building2, Users, UserCheck, TrendingUp, Wallet, ArrowRight,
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

export function OwnerDashboardPage() {
  const [data, setData] = useState<OwnerOverviewRes | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get<OwnerOverviewRes>('/dashboard/owner').then((r) => setData(r.data)).catch(() => setData(null));
  }, []);

  const totals = data?.totals;

  const focusBranch = (branchId: number) => {
    localStorage.setItem('edua_active_branch', String(branchId));
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-edua-navy-soft px-3 py-0.5 text-[11px] font-bold text-edua-navy dark:bg-slate-800 dark:text-blue-300">
            <Crown className="h-3.5 w-3.5" /> Ringkasan Eksekutif Owner
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard Keseluruhan Cabang
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Pantau performa gabungan seluruh pusat dan cabang — {formatDateID(new Date())}
          </p>
        </div>
      </div>

      {/* Total Gabungan Semua Cabang */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Cabang', value: totals?.totalCabang ?? 0, icon: Building2, cls: 'text-edua-navy bg-edua-navy-soft' },
          { label: 'Total Siswa Aktif', value: totals?.siswaAktif ?? 0, icon: Users, cls: 'text-edua-navy bg-edua-navy-soft' },
          { label: 'Total Tutor Aktif', value: totals?.tutorAktif ?? 0, icon: UserCheck, cls: 'text-edua-navy bg-edua-navy-soft' },
          { label: 'Total Prospek', value: totals?.prospekTerbuka ?? 0, icon: TrendingUp, cls: 'text-emerald-700 bg-emerald-50' },
          { label: 'Total Tunggakan', value: formatRupiah(totals?.tunggakan ?? 0), icon: Wallet, cls: 'text-edua-red bg-edua-red-soft' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <div className={`rounded-xl p-2 ${c.cls} dark:bg-slate-800`}>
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

      {/* Total Keuangan Gabungan */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-edua-navy p-5 text-white shadow-sm">
          <div className="text-xs font-semibold text-blue-200">Total Pemasukan Gabungan</div>
          <div className="mt-2 font-mono text-2xl font-extrabold tabular-nums">{formatRupiah(totals?.pemasukan ?? 0)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Total Beban Gabungan</div>
          <div className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-edua-red">{formatRupiah(totals?.beban ?? 0)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-500">Laba / (Rugi) Bersih Gabungan</div>
          <div className={`mt-2 font-mono text-2xl font-extrabold tabular-nums ${(totals?.labaBersih ?? 0) >= 0 ? 'text-emerald-700' : 'text-edua-red'}`}>
            {formatRupiah(totals?.labaBersih ?? 0)}
          </div>
        </div>
      </div>

      {/* Kartu Perbandingan Per Cabang */}
      <div className="grid gap-5 md:grid-cols-2">
        {(data?.branches ?? []).map((b) => (
          <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-edua-navy/40 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <span className="rounded bg-edua-navy-soft px-2 py-0.5 font-mono text-[10px] font-bold text-edua-navy">{b.kode}</span>
                <h2 className="mt-1 text-lg font-extrabold">{b.nama}</h2>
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
        ))}
      </div>

      {/* Grafik Perbandingan Cabang */}
      {(data?.branches ?? []).length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-bold">Perbandingan Keuangan Antar Cabang</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.branches ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="kode" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Number(v) / 1000000}jt`} />
                <Tooltip formatter={(val) => formatRupiah(Number(val))} />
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
