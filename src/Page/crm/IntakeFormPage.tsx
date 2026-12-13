import { useState } from 'react';
import { FileText, ExternalLink, Copy, CheckCircle2, Share2 } from 'lucide-react';

export function IntakeFormPage() {
  const [showEmail, setShowEmail] = useState(true);
  const [showMinat, setShowMinat] = useState(true);
  const [showCatatan, setShowCatatan] = useState(true);
  const [copied, setCopied] = useState(false);

  const publicUrl = `${window.location.origin}/daftar`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`Halo! Daftar bimbingan belajar EduA Indonesia melalui link ini: ${publicUrl}`)}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <FileText className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Formulir Pendaftaran Publik (Intake Form)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Semua toggle field tersinkron penuh dengan live preview (termasuk <strong>Minat Mapel</strong> — fix bug Westra!).
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          Menerima Pendaftaran
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Link Publik Tanpa Login</h2>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={publicUrl}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                onClick={copyLink}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-edua-navy px-3 py-2 text-xs font-bold text-white hover:bg-edua-navy-dark"
              >
                {copied ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Disalin' : 'Salin'}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="/daftar"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Buka Formulir
              </a>
              <a
                href={waShareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Share2 className="h-3.5 w-3.5" /> Bagikan via WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold">Konfigurasi Field Formulir</h2>
            <div className="space-y-3 text-sm">
              <label className="flex items-center justify-between">
                <span>Nama Lengkap <span className="text-[10px] font-bold text-edua-red">(Wajib)</span></span>
                <input type="checkbox" checked disabled />
              </label>
              <label className="flex items-center justify-between">
                <span>No. WhatsApp <span className="text-[10px] font-bold text-edua-red">(Wajib)</span></span>
                <input type="checkbox" checked disabled />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span>Email</span>
                <input type="checkbox" checked={showEmail} onChange={(e) => setShowEmail(e.target.checked)} />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span>Minat Mata Pelajaran</span>
                <input type="checkbox" checked={showMinat} onChange={(e) => setShowMinat(e.target.checked)} />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span>Catatan / Pesan</span>
                <input type="checkbox" checked={showCatatan} onChange={(e) => setShowCatatan(e.target.checked)} />
              </label>
            </div>
          </div>
        </div>

        {/* Live Mobile Preview */}
        <div className="flex justify-center">
          <div className="w-full max-w-xs rounded-[2rem] border-8 border-slate-900 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 text-center">
              <img
                src="/logo-edua.jpeg"
                alt="EduA"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className="mx-auto mb-2 h-11 w-11 rounded-xl object-cover"
              />
              <div className="text-sm font-extrabold text-edua-navy dark:text-white">
                Daftar Les Edu<span className="text-edua-red">A</span>
              </div>
              <div className="text-[10px] text-slate-400">Preview Tampilan Ponsel</div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">Nama Lengkap *</div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">+62 No. WhatsApp *</div>
              {showEmail && <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">Email</div>}
              {showMinat && <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-400 dark:border-slate-700 dark:bg-slate-800">Minat Mata Pelajaran</div>}
              {showCatatan && <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-4 text-slate-400 dark:border-slate-700 dark:bg-slate-800">Catatan / Pertanyaan</div>}
              <div className="rounded-lg bg-edua-navy py-2 text-center font-bold text-white">Kirim Pendaftaran</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
