import { useEffect, useState } from 'react';
import { Wallet, CheckCircle2, AlertCircle, Banknote, Printer, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '@/services/api';
import { formatRupiah } from '@/lib/format';

interface PayrollRow {
  id: number;
  nip: string;
  nama_lengkap: string;
  status_kepegawaian: string;
  jumlah_sesi: number;
  total_honor: number;
  sesi_pengganti_diambil: number;
  kode_akun_beban: string;
  nama_akun_beban: string;
}

export function PayrollPage() {
  const [bulan, setBulan] = useState(new Date().toISOString().slice(0, 7));
  const [rows, setRows] = useState<PayrollRow[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const load = async (m = bulan) => {
    try {
      const res = await api.get('/keuangan/payroll', { params: { bulan: m } });
      setRows(res.data.payroll || []);
    } catch {
      notify('err', 'Gagal memuat rekap payroll.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePay = async (row: PayrollRow, metode: 'transfer' | 'tunai') => {
    try {
      const res = await api.post(`/keuangan/payroll/${row.id}/bayar`, {
        bulan,
        nominal: row.total_honor,
        metode,
      });
      notify('ok', res.data.message);
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal membayar honor.');
    }
  };

  const totalAll = rows.reduce((a, b) => a + b.total_honor, 0);

  const exportPayrollExcel = () => {
    const wb = XLSX.utils.book_new();
    const sheetData = [
      ['NIP', 'Nama Tutor', 'Status Kepegawaian', 'Akun Beban', 'Sesi Aktual', 'Sesi Substitute', 'Total Honor (Rp)'],
      ...rows.map((r) => [
        r.nip,
        r.nama_lengkap,
        r.status_kepegawaian,
        `${r.kode_akun_beban} - ${r.nama_akun_beban}`,
        r.jumlah_sesi,
        r.sesi_pengganti_diambil,
        r.total_honor,
      ]),
      ['', 'TOTAL', '', '', '', '', totalAll],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sheetData), `Payroll ${bulan}`);
    XLSX.writeFile(wb, `Payroll_EduA_${bulan}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Wallet className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Payroll & Slip Gaji Otomatis
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Dihitung dari <code className="font-mono text-xs">tutor_aktual_id</code> (honor Substitute otomatis berpindah) & akun beban terpisah <strong>Tetap (5-10101)</strong> vs <strong>Tidak Tetap (5-10102)</strong>!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="month"
            value={bulan}
            onChange={(e) => {
              setBulan(e.target.value);
              load(e.target.value);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            onClick={exportPayrollExcel}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 print:hidden"
          >
            <Download className="h-3.5 w-3.5" /> Export Excel
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold hover:bg-slate-50 print:hidden dark:border-slate-700 dark:bg-slate-900"
          >
            <Printer className="h-3.5 w-3.5" /> Cetak Rekap
          </button>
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

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Tutor</th>
              <th className="px-4 py-3">Akun Beban Otomatis</th>
              <th className="px-4 py-3 text-center">Sesi Aktual</th>
              <th className="px-4 py-3 text-right">Total Honor</th>
              <th className="px-4 py-3 text-right print:hidden">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                  Belum ada data tutor aktif.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{r.nama_lengkap}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {r.nip} • {r.status_kepegawaian}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-mono font-bold text-edua-navy dark:text-blue-300">{r.kode_akun_beban}</span>
                    <div className="text-[11px] text-slate-500">{r.nama_akun_beban}</div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-mono font-bold">{r.jumlah_sesi}</span>
                    {r.sesi_pengganti_diambil > 0 && (
                      <div className="text-[10px] font-bold text-emerald-600">
                        +{r.sesi_pengganti_diambil} substitute
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-edua-navy dark:text-blue-300">
                    {formatRupiah(r.total_honor)}
                  </td>
                  <td className="px-4 py-3 text-right print:hidden">
                    {r.total_honor > 0 ? (
                      <button
                        onClick={() => handlePay(r, 'transfer')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <Banknote className="h-3.5 w-3.5" /> Bayar & Auto-Jurnal
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Rp 0</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold dark:border-slate-700 dark:bg-slate-800/60">
              <td colSpan={3} className="px-4 py-3 text-xs uppercase">Total Beban Honor Bulan {bulan}</td>
              <td className="px-4 py-3 text-right font-mono text-base tabular-nums text-edua-navy dark:text-blue-300">
                {formatRupiah(totalAll)}
              </td>
              <td className="print:hidden" />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
