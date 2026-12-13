import { useEffect, useState, type FormEvent } from 'react';
import { Settings, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/services/api';

const DEFAULT_KEYS = [
  { key: 'nama_brand', label: 'Nama Platform / Lembaga' },
  { key: 'warna_utama', label: 'Warna Utama (Royal Navy)' },
  { key: 'warna_aksen', label: 'Warna Aksen (Crimson Red)' },
  { key: 'istilah_siswa', label: 'Istilah White-Label: Siswa' },
  { key: 'istilah_tutor', label: 'Istilah White-Label: Tutor' },
  { key: 'istilah_sesi', label: 'Istilah White-Label: Sesi' },
  { key: 'istilah_mapel', label: 'Istilah White-Label: Mata Pelajaran' },
  { key: 'toleransi_terlambat_menit', label: 'Toleransi Keterlambatan (menit)' },
];

export function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    api.get('/pengaturan').then((r) => setSettings(r.data.settings || {})).catch(() => notify('err', 'Gagal memuat pengaturan.'));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put('/pengaturan', { settings });
      notify('ok', res.data.message);
    } catch {
      notify('err', 'Gagal menyimpan pengaturan.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Settings className="h-6 w-6 text-edua-navy dark:text-blue-400" />
          Branding & Terminologi (Words)
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Konfigurasi identitas merek & istilah <em>white-label</em> ala Westra — tersimpan di tabel <code className="font-mono text-xs">pengaturan_aplikasi</code>.
        </p>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-4 sm:grid-cols-2">
          {DEFAULT_KEYS.map((item) => {
            const isColor = item.key.startsWith('warna_');
            return (
              <div key={item.key}>
                <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  {item.label}
                </label>
                <div className="flex items-center gap-2">
                  {isColor && (
                    <input
                      type="color"
                      value={settings[item.key] || '#203989'}
                      onChange={(e) => setSettings({ ...settings, [item.key]: e.target.value })}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 bg-transparent"
                    />
                  )}
                  <input
                    value={settings[item.key] ?? ''}
                    onChange={(e) => setSettings({ ...settings, [item.key]: e.target.value })}
                    className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-edua-navy dark:border-slate-700 dark:bg-slate-800 ${
                      isColor ? 'font-mono uppercase' : ''
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <button className="inline-flex items-center gap-2 rounded-xl bg-edua-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
            <Save className="h-4 w-4" /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
