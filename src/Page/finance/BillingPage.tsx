import { useEffect, useState, type FormEvent } from 'react';
import { CreditCard, Plus, CheckCircle2, AlertCircle, Banknote } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface Tagihan {
  id: number;
  nomor_tagihan: string;
  nama_siswa: string;
  nis: string;
  total_tagihan: number;
  total_dibayar: number;
  jatuh_tempo: string;
  status: 'belum_lunas' | 'sebagian' | 'lunas' | 'kadaluarsa' | 'batal';
}

interface SiswaRef { id: number; nis: string; nama_lengkap: string; }

const STATUS_BADGE: Record<Tagihan['status'], string> = {
  belum_lunas: 'bg-edua-red-soft text-edua-red',
  sebagian: 'bg-amber-50 text-amber-800',
  lunas: 'bg-emerald-50 text-emerald-700',
  kadaluarsa: 'bg-slate-100 text-slate-500',
  batal: 'bg-slate-100 text-slate-500',
};

export function BillingPage() {
  const [rows, setRows] = useState<Tagihan[]>([]);
  const [siswa, setSiswa] = useState<SiswaRef[]>([]);
  const [paying, setPaying] = useState<Tagihan | null>(null);
  const [payForm, setPayForm] = useState({ nominal: '', metode: 'tunai' });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({ siswa_id: '', total_tagihan: '500000', jatuh_tempo: nextMonth });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const load = async () => {
    try {
      const res = await api.get('/keuangan/tagihan');
      setRows(res.data.tagihan || []);
      setSiswa(res.data.refs?.siswa || []);
    } catch {
      notify('err', 'Gagal memuat data tagihan.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/keuangan/tagihan', {
        siswa_id: Number(form.siswa_id),
        total_tagihan: Number(form.total_tagihan),
        jatuh_tempo: form.jatuh_tempo,
      });
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal membuat tagihan.');
    }
  };

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!paying) return;
    try {
      const res = await api.post(`/keuangan/tagihan/${paying.id}/bayar`, {
        nominal: Number(payForm.nominal),
        metode: payForm.metode,
      });
      notify('ok', res.data.message);
      setPaying(null);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mencatat pembayaran.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <CreditCard className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Tagihan & Pembayaran
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Setiap pembayaran otomatis menerbitkan <strong>Jurnal Double-Entry Seimbang</strong> (Kas/Bank/Gateway ↔ Pendapatan Jasa Bimbel)!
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
          <h2 className="text-sm font-bold">Buat Tagihan Baru</h2>
          <select
            required
            value={form.siswa_id}
            onChange={(e) => setForm({ ...form, siswa_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Siswa * --</option>
            {siswa.map((s) => (
              <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.nis})</option>
            ))}
          </select>
          <input
            type="number"
            min={1000}
            required
            placeholder="Nominal Tagihan (Rp)"
            value={form.total_tagihan}
            onChange={(e) => setForm({ ...form, total_tagihan: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="date"
            required
            value={form.jatuh_tempo}
            onChange={(e) => setForm({ ...form, jatuh_tempo: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Terbitkan Tagihan
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3">Tagihan</th>
                <th className="px-4 py-3">Total / Dibayar</th>
                <th className="px-4 py-3">Jatuh Tempo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                    Belum ada tagihan. Buat tagihan pertama lalu klik <strong>Bayar</strong> untuk melihat Auto-Jurnal!
                  </td>
                </tr>
              ) : (
                rows.map((t) => {
                  const sisa = Number(t.total_tagihan) - Number(t.total_dibayar);
                  return (
                    <tr key={t.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{t.nama_siswa}</div>
                        <div className="font-mono text-[11px] text-slate-400">{t.nomor_tagihan}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">
                        <div className="font-bold">{formatRupiah(t.total_tagihan)}</div>
                        <div className="text-[11px] text-emerald-700">Masuk: {formatRupiah(t.total_dibayar)}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{formatDateID(t.jatuh_tempo)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_BADGE[t.status]}`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {sisa > 0 && (
                          <button
                            onClick={() => {
                              setPaying(t);
                              setPayForm({ nominal: String(sisa), metode: 'transfer_manual' });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                          >
                            <Banknote className="h-3.5 w-3.5" /> Bayar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Bayar */}
      {paying && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
          <form
            onSubmit={handlePay}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="text-base font-extrabold">Catat Pembayaran + Auto-Jurnal</h3>
            <p className="text-xs text-slate-500">
              {paying.nomor_tagihan} — <strong>{paying.nama_siswa}</strong> (Sisa:{' '}
              <span className="font-mono font-bold text-edua-red">
                {formatRupiah(Number(paying.total_tagihan) - Number(paying.total_dibayar))}
              </span>
              )
            </p>
            <input
              type="number"
              min={1}
              required
              value={payForm.nominal}
              onChange={(e) => setPayForm({ ...payForm, nominal: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={payForm.metode}
              onChange={(e) => setPayForm({ ...payForm, metode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="tunai">Kas Tunai (Debet 1-10101)</option>
              <option value="transfer_manual">Transfer Bank BCA (Debet 1-10102)</option>
              <option value="qris_dinamis">QRIS Dinamis / Gateway (Debet 1-10103)</option>
              <option value="virtual_account">Virtual Account / Gateway (Debet 1-10103)</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPaying(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Batal
              </button>
              <button className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
                Simpan & Posting Jurnal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
