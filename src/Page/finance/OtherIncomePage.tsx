import { useEffect, useState, type FormEvent } from 'react';
import { ShoppingBag, Plus, AlertTriangle, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface Barang { id: number; kode_barang: string; nama_barang: string; kategori: string; harga_jual: number; stok: number; batas_minimum: number; }
interface Sale { id: number; nama_barang: string; nama_siswa: string | null; jumlah: number; total_nominal: number; metode: string; dijual_pada: string; }

export function OtherIncomePage() {
  const [barang, setBarang] = useState<Barang[]>([]);
  const [penjualan, setPenjualan] = useState<Sale[]>([]);
  const [siswa, setSiswa] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [itemForm, setItemForm] = useState({ kode_barang: '', nama_barang: '', kategori: 'Modul / Buku', harga_jual: '50000', stok: '10', batas_minimum: '5' });
  const [saleForm, setSaleForm] = useState({ barang_id: '', siswa_id: '', jumlah: '1', metode: 'tunai' });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async () => {
    try {
      const res = await api.get('/other-income');
      setBarang(res.data.barang || []);
      setPenjualan(res.data.penjualan || []);
      setSiswa(res.data.refs?.siswa || []);
    } catch {
      notify('err', 'Gagal memuat data inventaris.');
    }
  };

  useEffect(() => { load(); }, []);

  const addItem = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/other-income/barang', itemForm);
      notify('ok', res.data.message);
      setItemForm({ ...itemForm, kode_barang: '', nama_barang: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah barang.');
    }
  };

  const sell = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/other-income/jual', saleForm);
      notify('ok', res.data.message);
      setSaleForm({ barang_id: '', siswa_id: '', jumlah: '1', metode: 'tunai' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mencatat penjualan.');
    }
  };

  const exportExcel = () => {
    const wb = XLSX.utils.book_new();
    const data = [
      ['Tanggal', 'Barang', 'Siswa', 'Qty', 'Metode', 'Total (Rp)'],
      ...penjualan.map((s) => [formatDateID(s.dijual_pada), s.nama_barang, s.nama_siswa || '-', s.jumlah, s.metode, s.total_nominal]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(data), 'Penjualan Lain');
    XLSX.writeFile(wb, 'Penjualan_Lain_EduA.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <ShoppingBag className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Other Income & Inventaris Stok
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Penjualan buku/modul/seragam otomatis memotong stok & memposting <strong>Auto-Jurnal 4-10201</strong>!
          </p>
        </div>
        <button onClick={exportExcel} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700">
          <Download className="h-3.5 w-3.5" /> Export Excel
        </button>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5">
          <form onSubmit={sell} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Catat Penjualan + Auto-Jurnal</h2>
            <select required value={saleForm.barang_id} onChange={(e) => setSaleForm({ ...saleForm, barang_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Barang * --</option>
              {barang.map((b) => <option key={b.id} value={b.id}>{b.nama_barang} (stok: {b.stok} • {formatRupiah(b.harga_jual)})</option>)}
            </select>
            <select value={saleForm.siswa_id} onChange={(e) => setSaleForm({ ...saleForm, siswa_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pembeli / Siswa (Opsional) --</option>
              {siswa.map((s) => <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={1} value={saleForm.jumlah} onChange={(e) => setSaleForm({ ...saleForm, jumlah: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
              <select value={saleForm.metode} onChange={(e) => setSaleForm({ ...saleForm, metode: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="tunai">Tunai</option>
                <option value="transfer_manual">Transfer Bank</option>
                <option value="qris_dinamis">QRIS</option>
              </select>
            </div>
            <button className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700">
              Simpan Penjualan
            </button>
          </form>

          <form onSubmit={addItem} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Tambah Barang Inventaris</h2>
            <input required placeholder="Kode (mis. MOD-IPA-01)" value={itemForm.kode_barang} onChange={(e) => setItemForm({ ...itemForm, kode_barang: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs uppercase dark:border-slate-700 dark:bg-slate-800" />
            <input required placeholder="Nama Barang *" value={itemForm.nama_barang} onChange={(e) => setItemForm({ ...itemForm, nama_barang: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={0} placeholder="Harga Jual" value={itemForm.harga_jual} onChange={(e) => setItemForm({ ...itemForm, harga_jual: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
              <input type="number" min={0} placeholder="Stok Awal" value={itemForm.stok} onChange={(e) => setItemForm({ ...itemForm, stok: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Tambah Barang
            </button>
          </form>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">Stok Barang ({barang.length})</div>
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {barang.map((b) => {
                  const low = b.stok <= b.batas_minimum;
                  return (
                    <tr key={b.id}>
                      <td className="px-4 py-3"><div className="font-bold text-sm">{b.nama_barang}</div><div className="font-mono text-slate-400">{b.kode_barang} • {b.kategori}</div></td>
                      <td className="px-4 py-3 font-mono font-bold text-edua-navy">{formatRupiah(b.harga_jual)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono font-bold ${low ? 'bg-edua-red-soft text-edua-red' : 'bg-emerald-50 text-emerald-700'}`}>
                          {low && <AlertTriangle className="h-3 w-3" />}
                          Stok: {b.stok}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">Riwayat Penjualan ({penjualan.length})</div>
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {penjualan.length === 0 ? (
                  <tr><td className="px-4 py-6 text-center text-slate-400">Belum ada penjualan barang.</td></tr>
                ) : (
                  penjualan.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{formatDateID(s.dijual_pada)}</td>
                      <td className="px-4 py-2.5 font-semibold">{s.jumlah}x {s.nama_barang} {s.nama_siswa ? `— ${s.nama_siswa}` : ''}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-700">{formatRupiah(s.total_nominal)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
