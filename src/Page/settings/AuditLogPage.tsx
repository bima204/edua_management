import { useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID, formatTime24 } from '@/lib/format';

interface AuditLogRow {
  id: number;
  modul: string;
  aksi: string;
  keterangan: string;
  alamat_ip: string | null;
  sistem_operasi: string | null;
  dibuat_pada: string;
  nama_pengguna: string | null;
  email_pengguna: string | null;
}

export function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ logs: AuditLogRow[] }>('/audit-logs');
      setLogs(res.data.logs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <ShieldCheck className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Audit Trail Sistem
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Catatan permanen setiap login & perubahan data penting dari tabel <code className="font-mono text-xs">log_audit</code>.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Pengguna</th>
              <th className="px-4 py-3">Modul / Aksi</th>
              <th className="px-4 py-3">Keterangan</th>
              <th className="px-4 py-3">OS / IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                  Belum ada catatan aktivitas.
                </td>
              </tr>
            ) : (
              logs.map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">
                    {formatDateID(row.dibuat_pada)} {formatTime24(row.dibuat_pada)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{row.nama_pengguna || 'Sistem'}</div>
                    <div className="text-[11px] text-slate-400">{row.email_pengguna || '-'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-edua-navy-soft px-2 py-0.5 text-[10px] font-bold uppercase text-edua-navy">
                      {row.aksi}
                    </span>
                    <div className="mt-0.5 text-[11px] text-slate-500">{row.modul}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{row.keterangan}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-500">
                    {row.sistem_operasi || '-'} • {row.alamat_ip || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
