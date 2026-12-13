import { useEffect, useState, type FormEvent } from 'react';
import { Repeat, Plus, CheckCircle2, AlertCircle, XCircle, ArrowRight } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah, formatTime24 } from '@/lib/format';

interface SubReq {
  id: number;
  sesi_id: number;
  nama_mapel: string;
  nama_siswa: string | null;
  waktu_mulai: string;
  nominal_honor: number;
  nama_tutor_asal: string;
  nama_tutor_pengganti: string | null;
  mode_bagi_honor: string;
  persen_pengganti: number;
  alasan: string;
  status: 'menunggu' | 'diterima' | 'ditolak' | 'selesai';
}

interface HonorSummary {
  id: number;
  nama_lengkap: string;
  status_kepegawaian: string;
  honor_rencana_awal: number;
  honor_aktual_setelah_pengganti: number;
  jumlah_sesi_aktual: number;
}

interface SesiRef {
  id: number;
  waktu_mulai: string;
  nominal_honor: number;
  nama_mapel: string;
  nama_siswa: string | null;
  nama_tutor_aktual: string;
  tutor_aktual_id: number;
}

export function SubstituteRequestsPage() {
  const [requests, setRequests] = useState<SubReq[]>([]);
  const [honorSummary, setHonorSummary] = useState<HonorSummary[]>([]);
  const [sesiRefs, setSesiRefs] = useState<SesiRef[]>([]);
  const [tutorRefs, setTutorRefs] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [form, setForm] = useState({
    sesi_id: '',
    tutor_pengganti_id: '',
    mode_bagi_honor: 'alih_penuh',
    persen_pengganti: '100',
    alasan: '',
  });
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4500);
  };

  const load = async () => {
    try {
      const res = await api.get('/pengganti');
      setRequests(res.data.requests || []);
      setHonorSummary(res.data.honorSummary || []);
      setSesiRefs(res.data.refs?.sesi || []);
      setTutorRefs(res.data.refs?.tutor || []);
    } catch {
      notify('err', 'Gagal memuat data pengajuan pengganti.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/pengganti', form);
      notify('ok', res.data.message);
      setForm({ sesi_id: '', tutor_pengganti_id: '', mode_bagi_honor: 'alih_penuh', persen_pengganti: '100', alasan: '' });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengajukan pengganti.');
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const res = await api.post(`/pengganti/${id}/approve`);
      notify('ok', res.data.message);
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menyetujui pengalihan.');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await api.post(`/pengganti/${id}/reject`);
      notify('ok', 'Pengajuan ditolak.');
      load();
    } catch {
      notify('err', 'Gagal menolak pengajuan.');
    }
  };

  const selectedSession = sesiRefs.find((s) => String(s.id) === form.sesi_id);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex rounded-full bg-edua-red-soft px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-edua-red">
          Fitur Unggulan EduA — Tidak Ada di Westra & eBimbel
        </span>
        <h1 className="mt-2 flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Repeat className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Substitute Tutor & Realokasi Honor Otomatis
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Saat Tutor A izin dan digantikan Tutor B, klik <strong>Setujui & Alihkan Honor</strong> — sistem otomatis memindahkan hak jadwal & honor dalam 1 transaksi MySQL InnoDB!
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
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold">Ajukan Tutor Pengganti</h2>

          <select
            required
            value={form.sesi_id}
            onChange={(e) => setForm({ ...form, sesi_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Sesi * --</option>
            {sesiRefs.map((s) => (
              <option key={s.id} value={s.id}>
                #{s.id} {s.nama_mapel} • {s.nama_tutor_aktual} ({formatDateID(s.waktu_mulai)})
              </option>
            ))}
          </select>

          <select
            required
            value={form.tutor_pengganti_id}
            onChange={(e) => setForm({ ...form, tutor_pengganti_id: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">-- Pilih Tutor Pengganti * --</option>
            {tutorRefs
              .filter((t) => !selectedSession || t.id !== selectedSession.tutor_aktual_id)
              .map((t) => (
                <option key={t.id} value={t.id}>{t.nama_lengkap}</option>
              ))}
          </select>

          <textarea
            required
            placeholder="Alasan penggantian (mis. Tutor A sakit / dinas luar) *"
            rows={2}
            value={form.alasan}
            onChange={(e) => setForm({ ...form, alasan: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
          />

          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Plus className="h-3.5 w-3.5" /> Buat Pengajuan
          </button>
        </form>

        <div className="space-y-6 lg:col-span-2">
          {/* Daftar Pengajuan */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              Antrean Pengajuan Pengganti ({requests.length})
            </div>
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {requests.length === 0 ? (
                  <tr>
                    <td className="px-4 py-8 text-center text-sm text-slate-400">
                      Belum ada pengajuan tutor pengganti.
                    </td>
                  </tr>
                ) : (
                  requests.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">
                          {r.nama_mapel}{' '}
                          <span className="font-mono text-xs text-slate-400">
                            • {formatDateID(r.waktu_mulai)} {formatTime24(r.waktu_mulai)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-edua-red">{r.nama_tutor_asal}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                          <span className="font-semibold text-emerald-700">{r.nama_tutor_pengganti || '-'}</span>
                          <span className="font-mono text-[11px] font-bold text-edua-navy">
                            ({formatRupiah(r.nominal_honor)})
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">Alasan: {r.alasan}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {r.status === 'menunggu' ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleApprove(r.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Setujui & Alihkan Honor
                            </button>
                            <button
                              onClick={() => handleReject(r.id)}
                              className="rounded-lg p-1.5 text-edua-red hover:bg-edua-red-soft"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                              r.status === 'selesai' ? 'bg-emerald-50 text-emerald-700' : 'bg-edua-red-soft text-edua-red'
                            }`}
                          >
                            {r.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Live Rekap Realokasi Honor */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              Live Rekap Honor Tutor (Sebelum vs Sesudah Pengalihan)
            </div>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-[11px] uppercase text-slate-400 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5">Tutor</th>
                  <th className="px-4 py-2.5">Honor Awal</th>
                  <th className="px-4 py-2.5">Honor Aktual</th>
                  <th className="px-4 py-2.5 text-right">Selisih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {honorSummary.map((h) => {
                  const diff = Number(h.honor_aktual_setelah_pengganti) - Number(h.honor_rencana_awal);
                  return (
                    <tr key={h.id}>
                      <td className="px-4 py-2.5 font-semibold">{h.nama_lengkap}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                        {formatRupiah(h.honor_rencana_awal)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold text-edua-navy dark:text-blue-300">
                        {formatRupiah(h.honor_aktual_setelah_pengganti)}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-mono text-xs font-bold ${
                          diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-edua-red' : 'text-slate-400'
                        }`}
                      >
                        {diff > 0 ? `+${formatRupiah(diff)}` : formatRupiah(diff)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
