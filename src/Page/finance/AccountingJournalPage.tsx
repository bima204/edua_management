import { useEffect, useState, type FormEvent } from 'react';
import { Scale, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface JurnalDetail { id: number; kode_akun: string; nama_akun: string; debet: number; kredit: number; }
interface Jurnal {
  id: number;
  nomor_referensi: string;
  tanggal_jurnal: string;
  modul_sumber: string;
  keterangan: string;
  total_debet: number;
  total_kredit: number;
  detail: JurnalDetail[];
}
interface Akun { id: number; kode_akun: string; nama_akun: string; tipe_akun: string; }

export function AccountingJournalPage() {
  const [entries, setEntries] = useState<Jurnal[]>([]);
  const [akun, setAkun] = useState<Akun[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    tanggal_jurnal: today,
    keterangan: '',
    debet_akun_id: '',
    kredit_akun_id: '',
    nominal: '',
  });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4500);
  };

  const load = async () => {
    try {
      const res = await api.get('/akuntansi/jurnal');
      setEntries(res.data.jurnal || []);
      setAkun(res.data.akun || []);
    } catch {
      notify('err', 'Gagal memuat jurnal umum.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const nom = Number(form.nominal || 0);
    if (nom <= 0 || !form.debet_akun_id || !form.kredit_akun_id) {
      return notify('err', 'Lengkapi akun Debet, akun Kredit, dan nominal > 0.');
    }
    if (form.debet_akun_id === form.kredit_akun_id) {
      return notify('err', 'Akun Debet dan Kredit tidak boleh sama.');
    }

    try {
      const res = await api.post('/akuntansi/jurnal', {
        tanggal_jurnal: form.tanggal_jurnal,
        keterangan: form.keterangan,
        lines: [
          { akun_id: Number(form.debet_akun_id), debet: nom, kredit: 0 },
          { akun_id: Number(form.kredit_akun_id), debet: 0, kredit: nom },
        ],
      });
      notify('ok', res.data.message);
      setForm({ ...form, keterangan: '', nominal: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal memposting jurnal.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Scale className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Jurnal Umum & Buku Besar (Anti-Bug)
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Dijaga oleh constraint MySQL InnoDB <code className="font-mono text-xs">total_debet = total_kredit</code> agar mustahil terjadi jurnal berat sebelah seperti eBimbel.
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

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">+ Jurnal Manual (Penyesuaian / Beban)</h2>
          <input
            type="date"
            required
            value={form.tanggal_jurnal}
            onChange={(e) => setForm({ ...form, tanggal_jurnal: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            required
            placeholder="Keterangan (mis. Bayar listrik / gaji tutor)"
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <div>
            <label className="mb-1 block text-[11px] font-bold text-emerald-700">DEBET</label>
            <select
              required
              value={form.debet_akun_id}
              onChange={(e) => setForm({ ...form, debet_akun_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Akun Debet --</option>
              {akun.map((a) => (
                <option key={a.id} value={a.id}>{a.kode_akun} — {a.nama_akun}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-edua-red">KREDIT</label>
            <select
              required
              value={form.kredit_akun_id}
              onChange={(e) => setForm({ ...form, kredit_akun_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">-- Pilih Akun Kredit --</option>
              {akun.map((a) => (
                <option key={a.id} value={a.id}>{a.kode_akun} — {a.nama_akun}</option>
              ))}
            </select>
          </div>
          <input
            type="number"
            min={1}
            required
            placeholder="Nominal (Rp)"
            value={form.nominal}
            onChange={(e) => setForm({ ...form, nominal: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Posting Jurnal Seimbang
          </button>
        </form>

        <div className="space-y-3 lg:col-span-2">
          {entries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-900">
              Belum ada entri jurnal. Catat pembayaran di menu Tagihan atau posting jurnal manual di sebelah kiri!
            </div>
          ) : (
            entries.map((j) => (
              <div key={j.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <div>
                    <span className="font-mono text-xs font-bold text-edua-navy dark:text-blue-300">{j.nomor_referensi}</span>
                    <span className="ml-2 text-xs text-slate-500">{formatDateID(j.tanggal_jurnal)}</span>
                    <div className="text-xs font-semibold">{j.keterangan}</div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    SEIMBANG • {formatRupiah(j.total_debet)}
                  </span>
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {j.detail.map((d) => (
                      <tr key={d.id}>
                        <td className="px-4 py-2 font-mono text-slate-500">{d.kode_akun}</td>
                        <td className="px-4 py-2 font-medium">{d.nama_akun}</td>
                        <td className="px-4 py-2 text-right font-mono tabular-nums text-emerald-700">
                          {Number(d.debet) > 0 ? formatRupiah(d.debet) : '-'}
                        </td>
                        <td className="px-4 py-2 text-right font-mono tabular-nums text-edua-red">
                          {Number(d.kredit) > 0 ? formatRupiah(d.kredit) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
