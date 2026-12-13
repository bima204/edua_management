import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, TrendingUp, Repeat, CreditCard, ArrowRight } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatRupiah } from '@/lib/format';

interface TodoRes {
  prospek: Array<{ id: number; nama_lengkap: string; telepon: string; tahap: string; minat_mapel: string | null }>;
  pengganti: Array<{ id: number; alasan: string; nama_mapel: string; nama_tutor_asal: string }>;
  tagihan: Array<{ id: number; nomor_tagihan: string; total_tagihan: number; total_dibayar: number; jatuh_tempo: string; nama_siswa: string }>;
}

export function TodoPage() {
  const [data, setData] = useState<TodoRes>({ prospek: [], pengganti: [], tagihan: [] });

  useEffect(() => {
    api.get<TodoRes>('/todo').then((r) => setData(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <CheckSquare className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          To-do & Follow-up Hub
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Daftar tugas otomatis yang perlu segera ditindaklanjuti hari ini dari MySQL.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Follow-up Prospek */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold">
              <TrendingUp className="h-4 w-4 text-emerald-600" /> Follow-up Prospek ({data.prospek.length})
            </h2>
            <Link to="/leads" className="text-xs font-semibold text-edua-navy hover:underline">Lihat <ArrowRight className="inline h-3 w-3" /></Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.prospek.length === 0 ? (
              <p className="text-slate-400">Semua prospek sudah tertangani.</p>
            ) : (
              data.prospek.map((p) => (
                <div key={p.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="font-bold">{p.nama_lengkap}</div>
                  <div className="text-slate-500">{p.telepon} • {p.tahap}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Substitute Pending */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold">
              <Repeat className="h-4 w-4 text-edua-red" /> Menunggu Pengganti ({data.pengganti.length})
            </h2>
            <Link to="/substitutes" className="text-xs font-semibold text-edua-navy hover:underline">Lihat <ArrowRight className="inline h-3 w-3" /></Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.pengganti.length === 0 ? (
              <p className="text-slate-400">Tidak ada pengajuan pengganti tertunda.</p>
            ) : (
              data.pengganti.map((p) => (
                <div key={p.id} className="rounded-xl bg-edua-red-soft p-3 text-edua-red">
                  <div className="font-bold">{p.nama_mapel} — {p.nama_tutor_asal}</div>
                  <div>{p.alasan}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tagihan Belum Lunas */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold">
              <CreditCard className="h-4 w-4 text-amber-600" /> Tagihan Belum Lunas ({data.tagihan.length})
            </h2>
            <Link to="/billing" className="text-xs font-semibold text-edua-navy hover:underline">Lihat <ArrowRight className="inline h-3 w-3" /></Link>
          </div>
          <div className="space-y-2 text-xs">
            {data.tagihan.length === 0 ? (
              <p className="text-slate-400">Semua tagihan sudah lunas.</p>
            ) : (
              data.tagihan.map((t) => (
                <div key={t.id} className="rounded-xl bg-amber-50 p-3 text-amber-900">
                  <div className="font-bold">{t.nama_siswa} • {t.nomor_tagihan}</div>
                  <div className="font-mono">
                    Sisa {formatRupiah(Number(t.total_tagihan) - Number(t.total_dibayar))} • JT {formatDateID(t.jatuh_tempo)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
