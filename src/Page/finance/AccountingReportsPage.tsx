import { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, RefreshCw, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface AkunSaldo { kode_akun: string; nama_akun: string; saldo: number; }
interface LaporanRes {
  periode: { tglAwal: string; tglAkhir: string };
  labaRugi: { pendapatan: AkunSaldo[]; beban: AkunSaldo[]; totalPendapatan: number; totalBeban: number; labaBersih: number };
  neraca: {
    aset: AkunSaldo[];
    kewajiban: AkunSaldo[];
    modal: AkunSaldo[];
    labaBerjalan: number;
    totalAset: number;
    totalKewajiban: number;
    totalModal: number;
    totalPasiva: number;
    isBalanced: boolean;
  };
}

export function AccountingReportsPage() {
  const year = new Date().getFullYear();
  const [tglAwal, setTglAwal] = useState(`${year}-01-01`);
  const [tglAkhir, setTglAkhir] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState<LaporanRes | null>(null);

  const load = async () => {
    const res = await api.get<LaporanRes>('/akuntansi/laporan', { params: { tgl_awal: tglAwal, tgl_akhir: tglAkhir } });
    setData(res.data);
  };

  const exportExcel = () => {
    if (!data) return;
    const wb = XLSX.utils.book_new();
    const lrSheet = [
      ['KATEGORI', 'KODE AKUN', 'NAMA AKUN', 'SALDO (Rp)'],
      ...data.labaRugi.pendapatan.map((a) => ['Pendapatan', a.kode_akun, a.nama_akun, a.saldo]),
      ['TOTAL', '', 'Total Pendapatan', data.labaRugi.totalPendapatan],
      ...data.labaRugi.beban.map((a) => ['Beban', a.kode_akun, a.nama_akun, a.saldo]),
      ['TOTAL', '', 'Total Beban', data.labaRugi.totalBeban],
      ['LABA/RUGI', '', 'Laba / (Rugi) Bersih', data.labaRugi.labaBersih],
    ];
    const nrSheet = [
      ['KELOMPOK', 'KODE AKUN', 'NAMA AKUN', 'SALDO (Rp)'],
      ...data.neraca.aset.map((a) => ['Aset', a.kode_akun, a.nama_akun, a.saldo]),
      ['TOTAL', '', 'Total Aset', data.neraca.totalAset],
      ...data.neraca.kewajiban.map((a) => ['Kewajiban', a.kode_akun, a.nama_akun, a.saldo]),
      ...data.neraca.modal.map((a) => ['Modal', a.kode_akun, a.nama_akun, a.saldo]),
      ['Modal', '', 'Laba / (Rugi) Berjalan', data.neraca.labaBerjalan],
      ['TOTAL', '', 'Total Pasiva', data.neraca.totalPasiva],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lrSheet), 'Laba Rugi');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(nrSheet), 'Neraca');
    XLSX.writeFile(wb, `Laporan_Keuangan_EduA_${tglAwal}_sd_${tglAkhir}.xlsx`);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <BarChart3 className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Laba Rugi & Neraca (Single Source of Truth)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Filter rentang tanggal lengkap (<strong>Tanggal Awal & Akhir</strong>) — 100% dihitung langsung dari tabel <code className="font-mono text-xs">detail_jurnal</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          <input
            type="date"
            value={tglAwal}
            onChange={(e) => setTglAwal(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <span className="text-xs text-slate-400">s.d.</span>
          <input
            type="date"
            value={tglAkhir}
            onChange={(e) => setTglAkhir(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-edua-navy-dark"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Filter
          </button>
          <button
            onClick={exportExcel}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export Excel
          </button>
        </div>
      </div>

      {data && (
        <>
          {/* LABA RUGI */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-base font-extrabold">Laporan Laba Rugi</h2>
              <span className="font-mono text-xs text-slate-500">
                {formatDateID(data.periode.tglAwal)} – {formatDateID(data.periode.tglAkhir)}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-emerald-700">Pendapatan</h3>
                <div className="space-y-1.5 text-sm">
                  {data.labaRugi.pendapatan.map((a) => (
                    <div key={a.kode_akun} className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{a.kode_akun} {a.nama_akun}</span>
                      <span className="font-mono font-semibold tabular-nums">{formatRupiah(a.saldo)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-slate-700">
                    <span>Total Pendapatan</span>
                    <span className="font-mono text-emerald-700">{formatRupiah(data.labaRugi.totalPendapatan)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-edua-red">Beban Operasional</h3>
                <div className="space-y-1.5 text-sm">
                  {data.labaRugi.beban.map((a) => (
                    <div key={a.kode_akun} className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{a.kode_akun} {a.nama_akun}</span>
                      <span className="font-mono font-semibold tabular-nums">{formatRupiah(a.saldo)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-slate-700">
                    <span>Total Beban</span>
                    <span className="font-mono text-edua-red">{formatRupiah(data.labaRugi.totalBeban)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-edua-navy-soft px-4 py-3 dark:bg-slate-800">
              <span className="font-bold text-edua-navy dark:text-blue-200">Laba / (Rugi) Bersih</span>
              <span className={`font-mono text-lg font-extrabold tabular-nums ${data.labaRugi.labaBersih >= 0 ? 'text-emerald-700' : 'text-edua-red'}`}>
                {formatRupiah(data.labaRugi.labaBersih)}
              </span>
            </div>
          </div>

          {/* NERACA */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-base font-extrabold">Laporan Neraca (s.d. {formatDateID(data.periode.tglAkhir)})</h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  data.neraca.isBalanced ? 'bg-emerald-50 text-emerald-700' : 'bg-edua-red-soft text-edua-red'
                }`}
              >
                {data.neraca.isBalanced ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {data.neraca.isBalanced ? 'NERACA SEIMBANG (BALANCE)' : 'ADA SELISIH'}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-edua-navy dark:text-blue-300">ASET (AKTIVA)</h3>
                <div className="space-y-1.5 text-sm">
                  {data.neraca.aset.map((a) => (
                    <div key={a.kode_akun} className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{a.kode_akun} {a.nama_akun}</span>
                      <span className="font-mono font-semibold tabular-nums">{formatRupiah(a.saldo)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-extrabold dark:border-slate-700">
                    <span>Total Aset</span>
                    <span className="font-mono text-edua-navy dark:text-blue-300">{formatRupiah(data.neraca.totalAset)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-edua-navy dark:text-blue-300">KEWAJIBAN & MODAL (PASIVA)</h3>
                <div className="space-y-1.5 text-sm">
                  {data.neraca.kewajiban.map((a) => (
                    <div key={a.kode_akun} className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{a.kode_akun} {a.nama_akun}</span>
                      <span className="font-mono font-semibold tabular-nums">{formatRupiah(a.saldo)}</span>
                    </div>
                  ))}
                  {data.neraca.modal.map((a) => (
                    <div key={a.kode_akun} className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">{a.kode_akun} {a.nama_akun}</span>
                      <span className="font-mono font-semibold tabular-nums">{formatRupiah(a.saldo)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Laba / (Rugi) Berjalan</span>
                    <span className="font-mono font-semibold tabular-nums">{formatRupiah(data.neraca.labaBerjalan)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-extrabold dark:border-slate-700">
                    <span>Total Pasiva</span>
                    <span className="font-mono text-edua-navy dark:text-blue-300">{formatRupiah(data.neraca.totalPasiva)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
