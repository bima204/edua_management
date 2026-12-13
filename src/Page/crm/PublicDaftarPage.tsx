import { useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { api } from '@/services/api';

export function PublicDaftarPage() {
  const [form, setForm] = useState({ nama_lengkap: '', telepon: '', email: '', minat_mapel: '', catatan: '' });
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/public/intake', form);
      setDone(res.data.message);
      setForm({ nama_lengkap: '', telepon: '', email: '', minat_mapel: '', catatan: '' });
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal mengirim formulir.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 text-center">
          <img
            src="/logo-edua.jpeg"
            alt="EduA Indonesia"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
            className="mx-auto mb-3 h-14 w-14 rounded-2xl object-cover ring-1 ring-slate-200"
          />
          <h1 className="text-xl font-extrabold text-edua-navy dark:text-white">
            Formulir Pendaftaran Edu<span className="text-edua-red">A</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">Isi data singkat di bawah — tim kami segera menghubungi via WhatsApp.</p>
        </div>

        {done ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-800">
            <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
            <div className="text-sm font-bold">Terima Kasih!</div>
            <p className="mt-1 text-xs">{done}</p>
            <button onClick={() => setDone('')} className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
              Daftar Siswa Lain
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-edua-red-soft px-3 py-2 text-xs font-semibold text-edua-red">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
            <input
              required
              placeholder="Nama Lengkap Calon Siswa *"
              value={form.nama_lengkap}
              onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              required
              placeholder="Nomor WhatsApp (+62...) *"
              value={form.telepon}
              onChange={(e) => setForm({ ...form, telepon: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="email"
              placeholder="Email (opsional)"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              placeholder="Minat Mata Pelajaran (mis. Matematika / Inggris)"
              value={form.minat_mapel}
              onChange={(e) => setForm({ ...form, minat_mapel: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <textarea
              placeholder="Catatan / jadwal yang diinginkan (opsional)"
              rows={2}
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-edua-navy py-3 text-sm font-bold text-white hover:bg-edua-navy-dark disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {busy ? 'Mengirim...' : 'Kirim Pendaftaran'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
