import { useState } from 'react';
import { Tablet, Delete, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { api } from '@/services/api';

interface CheckinResult {
  namaDepan: string;
  jamMasuk: string;
  sesi: { mapel: string; tutor: string } | null;
  message: string;
}

export function KioskPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<CheckinResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const press = (digit: string) => {
    setError('');
    setResult(null);
    if (code.length < 6) setCode((c) => c + digit);
  };

  const backspace = () => {
    setError('');
    setCode((c) => c.slice(0, -1));
  };

  const submit = async () => {
    if (code.length !== 6) {
      setError('Masukkan tepat 6 digit kode check-in.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await api.post<CheckinResult>('/presensi/kiosk-checkin', { kode_akses: code });
      setResult(res.data);
      setCode('');
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Check-in gagal. Coba lagi.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="text-center">
        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-edua-navy-soft px-3.5 py-1 text-xs font-bold text-edua-navy">
          <Tablet className="h-3.5 w-3.5" /> Front-Desk Kiosk Mode
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">Check-in Mandiri Siswa</h1>
        <p className="mt-1 text-xs text-slate-500">
          Masukkan <strong>6 digit Kode Akses Wali/Siswa</strong> (terlihat di menu Direktori Siswa).
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
        {/* Display Digit */}
        <div className="mb-5 flex justify-center gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`flex h-12 w-11 items-center justify-center rounded-xl border-2 font-mono text-xl font-extrabold transition ${
                code[i]
                  ? 'border-edua-navy bg-edua-navy-soft text-edua-navy dark:border-blue-400 dark:bg-slate-800 dark:text-blue-200'
                  : 'border-slate-200 bg-slate-50 text-slate-300 dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              {code[i] || '•'}
            </div>
          ))}
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => press(d)}
              className="rounded-2xl border border-slate-200 bg-slate-50 py-3.5 font-mono text-xl font-bold transition hover:bg-edua-navy-soft hover:text-edua-navy active:scale-95 dark:border-slate-700 dark:bg-slate-800"
            >
              {d}
            </button>
          ))}
          <button
            onClick={backspace}
            className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 py-3.5 text-slate-500 hover:bg-edua-red-soft hover:text-edua-red dark:border-slate-700 dark:bg-slate-800"
          >
            <Delete className="h-5 w-5" />
          </button>
          <button
            onClick={() => press('0')}
            className="rounded-2xl border border-slate-200 bg-slate-50 py-3.5 font-mono text-xl font-bold transition hover:bg-edua-navy-soft hover:text-edua-navy active:scale-95 dark:border-slate-700 dark:bg-slate-800"
          >
            0
          </button>
          <button
            onClick={submit}
            disabled={busy || code.length !== 6}
            className="rounded-2xl bg-edua-navy py-3.5 text-sm font-extrabold text-white transition hover:bg-edua-navy-dark disabled:opacity-40"
          >
            {busy ? '...' : 'OK'}
          </button>
        </div>

        {result && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center text-emerald-800">
            <CheckCircle2 className="mx-auto mb-1 h-7 w-7 text-emerald-600" />
            <div className="text-base font-extrabold">{result.namaDepan} • {result.jamMasuk}</div>
            <div className="mt-0.5 text-xs">{result.message}</div>
            {result.sesi && (
              <div className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm">
                {result.sesi.mapel} — Tutor {result.sesi.tutor}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-edua-red-soft p-3 text-xs font-semibold text-edua-red">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        Mode Privasi Aktif: Layar publik hanya menampilkan nama depan, jam, & tutor.
      </div>
    </div>
  );
}
