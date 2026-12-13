import { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, AlertTriangle, RefreshCw, Download, BookOpen, Wallet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface AkunSaldo { kode_akun: string; nama_akun: string; saldo: number; }
interface LaporanRes {
  periode: { tglAwal: string; tglAkhir: string };
  labaRugi: { pendapatan: AkunSaldo[]; beban: AkunSaldo[]; totalPendapatan: number; totalBeban: number; labaBersih: number };
  neraca: {
    aset: AkunSaldo[]; kewajiban: AkunSaldo[]; modal: AkunSaldo[];
    labaBerjalan: number; totalAset: number; totalKewajiban: number;
    totalModal: number; totalPasiva: number; isBalanced: boolean;
  };
}
interface BukuBesarRes {
  akunList: Array<{ id: number; kode_akun: string; nama_akun: string; saldo_normal: string }>;
  selected: { id: number; kode_akun: string; nama_akun: string; saldo_normal: string } | null;
  rows: Array<{ tanggal_jurnal: string; nomor_referensi: string; keterangan: string; debet: number; kredit: number; saldo_berjalan: number }>;
  saldoAkhir: number;
}
interface ArusKasRes {
  rows: Array<{ tanggal_jurnal: string; nomor_referensi: string; keterangan: string; kode_akun: string; nama_akun: string; kas_masuk: number; kas_keluar: number }>;
  totalMasuk: number; totalKeluar: number; arusKasBersih: number;
}

export function AccountingReportsPage() {
  const year = new Date().getFullYear();
  const [tab, setTab] = useState<'laporan' | 'buku_besar' | 'arus_kas'>('laporan');
  const [tglAwal, setTglAwal] = useState(`${year}-01-01`);
  const [tglAkhir, setTglAkhir] = useState(new Date().toISOString().slice(0, 10));
  const [selectedAkunId, setSelectedAkunId] = useState<string>('');
  const [data, setData] = useState<LaporanRes | null>(null);
  const [bukuBesar, setBukuBesar] = useState<BukuBesarRes | null>(null);
  const [arusKas, setArusKas] = useState<ArusKasRes | null>(null);

  const loadAll = async (akunId = selectedAkunId) => {
    const params = { tgl_awal: tglAwal, tgl_akhir: tglAkhir };
    const [lr, bb, ak] = await Promise.all([
      api.get<LaporanRes>('/akuntansi/laporan', { params }),
      api.get<BukuBesarRes>('/akuntansi/buku-besar', { params: { ...params, akun_id: akunId || undefined } }),
      api.get<ArusKasRes>('/akuntansi/arus-kas', { params }),
    ]);
    setData(lr.data);
    setBukuBesar(bb.data);
    setArusKas(ak.data);
    if (!akunId && bb.data.selected) setSelectedAkunId(String(bb.data.selected.id));
  };

  useEffect(() => {
    loadAll();
  }, []);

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
    if (arusKas) {
      const akSheet = [
        ['TANGGAL', 'NO REF', 'AKUN', 'KETERANGAN', 'KAS MASUK', 'KAS KELUAR'],
        ...arusKas.rows.map((r) => [r.tanggal_jurnal, r.nomor_referensi, `${r.kode_akun} ${r.nama_akun}`, r.keterangan, r.kas_masuk, r.kas_keluar]),
        ['TOTAL', '', '', 'Arus Kas Bersih', arusKas.totalMasuk, arusKas.totalKeluar],
      ];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(akSheet), 'Arus Kas');
    }
    XLSX.writeFile(wb, `Laporan_Keuangan_EduA_${tglAwal}_sd_${tglAkhir}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <BarChart3 className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Laporan Keuangan Resmi (Single Source of Truth)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Laba Rugi, Neraca, <strong>Buku Besar</strong>, & <strong>Arus Kas</strong> — 100% sinkron dari tabel <code className="font-mono text-xs">detail_jurnal</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          <input type="date" value={tglAwal} onChange={(e) => setTglAwal(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800" />
          <span className="text-xs text-slate-400">s.d.</span>
          <input type="date" value={tglAkhir} onChange={(e) => setTglAkhir(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800" />
          <button onClick={() => loadAll()} className="inline-flex items-center gap-1.5 rounded-xl bg-edua-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <RefreshCw className="h-3.5 w-3.5" /> Filter
          </button>
          <button onClick={exportExcel} disabled={!data} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
            <Download className="h-3.5 w-3.5" /> Export Excel
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {([
          { id: 'laporan', label: 'Laba Rugi & Neraca', icon: BarChart3 },
          { id: 'buku_besar', label: 'Buku Besar (Ledger)', icon: BookOpen },
          { id: 'arus_kas', label: 'Arus Kas & Bank', icon: Wallet },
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

      {/* TAB 1: LABA RUGI & NERACA */}
      {tab === 'laporan' && data && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-base font-extrabold">Laporan Laba Rugi</h2>
              <span className="font-mono text-xs text-slate-500">{formatDateID(data.periode.tglAwal)} – {formatDateID(data.periode.tglAkhir)}</span>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-1.5 text-sm">
                <h3 className="mb-2 text-xs font-bold uppercase text-emerald-700">Pendapatan</h3>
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
              <div className="space-y-1.5 text-sm">
                <h3 className="mb-2 text-xs font-bold uppercase text-edua-red">Beban Operasional</h3>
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
            <div className="mt-5 flex items-center justify-between rounded-xl bg-edua-navy-soft px-4 py-3 dark:bg-slate-800">
              <span className="font-bold text-edua-navy dark:text-blue-200">Laba / (Rugi) Bersih</span>
              <span className={`font-mono text-lg font-extrabold tabular-nums ${data.labaRugi.labaBersih >= 0 ? 'text-emerald-700' : 'text-edua-red'}`}>
                {formatRupiah(data.labaRugi.labaBersih)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-base font-extrabold">Laporan Neraca (s.d. {formatDateID(data.periode.tglAkhir)})</h2>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${data.neraca.isBalanced ? 'bg-emerald-50 text-emerald-700' : 'bg-edua-red-soft text-edua-red'}`}>
                {data.neraca.isBalanced ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {data.neraca.isBalanced ? 'NERACA SEIMBANG (BALANCE)' : 'ADA SELISIH'}
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-1.5 text-sm">
                <h3 className="mb-2 text-xs font-bold uppercase text-edua-navy dark:text-blue-300">ASET (AKTIVA)</h3>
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
              <div className="space-y-1.5 text-sm">
                <h3 className="mb-2 text-xs font-bold uppercase text-edua-navy dark:text-blue-300">KEWAJIBAN & MODAL (PASIVA)</h3>
                {[...data.neraca.kewajiban, ...data.neraca.modal].map((a) => (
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
      )}

      {/* TAB 2: BUKU BESAR */}
      {tab === 'buku_besar' && bukuBesar && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={selectedAkunId}
              onChange={(e) => {
                setSelectedAkunId(e.target.value);
                loadAll(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              {bukuBesar.akunList.map((a) => (
                <option key={a.id} value={a.id}>{a.kode_akun} — {a.nama_akun} ({a.saldo_normal})</option>
              ))}
            </select>
            <div className="text-xs font-bold">
              Saldo Akhir:{' '}
              <span className="font-mono text-sm text-edua-navy dark:text-blue-300">{formatRupiah(bukuBesar.saldoAkhir)}</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-3 py-2.5">Tanggal</th>
                  <th className="px-3 py-2.5">No. Ref</th>
                  <th className="px-3 py-2.5">Keterangan</th>
                  <th className="px-3 py-2.5 text-right">Debet</th>
                  <th className="px-3 py-2.5 text-right">Kredit</th>
                  <th className="px-3 py-2.5 text-right">Saldo Berjalan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bukuBesar.rows.length === 0 ? (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-400">Belum ada mutasi pada akun ini.</td></tr>
                ) : (
                  bukuBesar.rows.map((r, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 font-mono">{formatDateID(r.tanggal_jurnal)}</td>
                      <td className="px-3 py-2 font-mono text-edua-navy dark:text-blue-300">{r.nomor_referensi}</td>
                      <td className="px-3 py-2">{r.keterangan}</td>
                      <td className="px-3 py-2 text-right font-mono text-emerald-700">{r.debet > 0 ? formatRupiah(r.debet) : '-'}</td>
                      <td className="px-3 py-2 text-right font-mono text-edua-red">{r.kredit > 0 ? formatRupiah(r.kredit) : '-'}</td>
                      <td className="px-3 py-2 text-right font-mono font-bold">{formatRupiah(r.saldo_berjalan)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ARUS KAS */}
      {tab === 'arus_kas' && arusKas && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-500">Total Kas Masuk</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-700">{formatRupiah(arusKas.totalMasuk)}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-500">Total Kas Keluar</div>
              <div className="mt-1 font-mono text-xl font-bold text-edua-red">{formatRupiah(arusKas.totalKeluar)}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-500">Arus Kas Bersih</div>
              <div className="mt-1 font-mono text-xl font-bold text-edua-navy dark:text-blue-300">{formatRupiah(arusKas.arusKasBersih)}</div>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Akun Kas / Bank</th>
                  <th className="px-4 py-3">Keterangan</th>
                  <th className="px-4 py-3 text-right">Kas Masuk</th>
                  <th className="px-4 py-3 text-right">Kas Keluar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {arusKas.rows.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Belum ada transaksi kas/bank pada periode ini.</td></tr>
                ) : (
                  arusKas.rows.map((r, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 font-mono">{formatDateID(r.tanggal_jurnal)}</td>
                      <td className="px-4 py-2.5">{r.kode_akun} {r.nama_akun}</td>
                      <td className="px-4 py-2.5">{r.keterangan}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-emerald-700">{r.kas_masuk > 0 ? formatRupiah(r.kas_masuk) : '-'}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-edua-red">{r.kas_keluar > 0 ? formatRupiah(r.kas_keluar) : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
