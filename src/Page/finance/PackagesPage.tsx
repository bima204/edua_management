import { useEffect, useState, type FormEvent } from 'react';
import { Package, Plus, CheckCircle2, AlertCircle, UserPlus } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface Paket { id: number; nama: string; nama_program: string; nama_mapel: string | null; tipe_tagihan: string; jumlah_sesi: number; masa_berlaku_hari: number; harga: number; }
interface Enrollment { id: number; nama_siswa: string; nis: string; nama_paket: string; total_sesi: number; sisa_sesi: number; tanggal_kadaluarsa: string; status: string; }

export function PackagesPage() {
  const [paket, setPaket] = useState<Paket[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment[]>([]);
  const [programs, setPrograms] = useState<Array<{ id: number; nama: string }>>([]);
  const [mapel, setMapel] = useState<Array<{ id: number; nama: string }>>([]);
  const [siswa, setSiswa] = useState<Array<{ id: number; nis: string; nama_lengkap: string }>>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [form, setForm] = useState({ program_id: '', mapel_id: '', nama: '', tipe_tagihan: 'kuota', jumlah_sesi: '8', masa_berlaku_hari: '30', harga: '600000' });
  const [enrollForm, setEnrollForm] = useState({ siswa_id: '', paket_id: '' });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const load = async () => {
    try {
      const res = await api.get('/paket');
      setPaket(res.data.paket || []);
      setEnrollment(res.data.enrollment || []);
      setPrograms(res.data.refs?.program || []);
      setMapel(res.data.refs?.mapel || []);
      setSiswa(res.data.refs?.siswa || []);
    } catch {
      notify('err', 'Gagal memuat paket belajar.');
    }
  };

  useEffect(() => { load(); }, []);

  const addPaket = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/paket', form);
      notify('ok', res.data.message);
      setForm({ ...form, nama: '' });
      load();
    } catch {
      notify('err', 'Gagal membuat paket.');
    }
  };

  const enroll = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/paket/enroll', enrollForm);
      notify('ok', res.data.message);
      setEnrollForm({ siswa_id: '', paket_id: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mendaftarkan paket.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Package className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Paket Belajar & Kuota Sesi
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Kelola paket (`kuota`, `bulanan`, `intensif`) dan daftarkan siswa — tagihan otomatis diterbitkan!
        </p>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5">
          <form onSubmit={addPaket} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">Buat Paket Baru</h2>
            <input required placeholder="Nama Paket (mis. Reguler 8 Sesi)" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <select required value={form.program_id} onChange={(e) => setForm({ ...form, program_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Program * --</option>
              {programs.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
            <select value={form.mapel_id} onChange={(e) => setForm({ ...form, mapel_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Mapel (Opsional) --</option>
              {mapel.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={1} placeholder="Jml Sesi" value={form.jumlah_sesi} onChange={(e) => setForm({ ...form, jumlah_sesi: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
              <input type="number" min={1} placeholder="Masa (hari)" value={form.masa_berlaku_hari} onChange={(e) => setForm({ ...form, masa_berlaku_hari: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <input type="number" min={0} required placeholder="Harga Paket (Rp)" value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan Paket
            </button>
          </form>

          <form onSubmit={enroll} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-1.5 text-sm font-bold"><UserPlus className="h-4 w-4 text-emerald-600" /> Daftarkan Siswa ke Paket</h2>
            <select required value={enrollForm.siswa_id} onChange={(e) => setEnrollForm({ ...enrollForm, siswa_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Siswa * --</option>
              {siswa.map((s) => <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.nis})</option>)}
            </select>
            <select required value={enrollForm.paket_id} onChange={(e) => setEnrollForm({ ...enrollForm, paket_id: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
              <option value="">-- Pilih Paket * --</option>
              {paket.map((p) => <option key={p.id} value={p.id}>{p.nama} ({formatRupiah(p.harga)})</option>)}
            </select>
            <button className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700">
              Enroll + Terbitkan Tagihan
            </button>
          </form>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">Daftar Paket ({paket.length})</div>
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paket.length === 0 ? (
                  <tr><td className="px-4 py-8 text-center text-xs text-slate-400">Belum ada paket belajar.</td></tr>
                ) : (
                  paket.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3"><div className="font-bold">{p.nama}</div><div className="text-[11px] text-slate-400">{p.nama_program} • {p.jumlah_sesi} sesi • {p.masa_berlaku_hari} hari</div></td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-edua-navy dark:text-blue-300">{formatRupiah(p.harga)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">Kuota Paket Siswa ({enrollment.length})</div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-400 dark:border-slate-800">
                <tr><th className="px-4 py-2">Siswa</th><th className="px-4 py-2">Paket</th><th className="px-4 py-2 text-center">Sisa Kuota</th><th className="px-4 py-2 text-right">Berlaku s.d.</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {enrollment.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">Belum ada enrollment siswa.</td></tr>
                ) : (
                  enrollment.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-2.5 font-semibold">{e.nama_siswa}</td>
                      <td className="px-4 py-2.5">{e.nama_paket}</td>
                      <td className="px-4 py-2.5 text-center font-mono font-bold text-edua-navy">{e.sisa_sesi}/{e.total_sesi}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-500">{formatDateID(e.tanggal_kadaluarsa)}</td>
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
