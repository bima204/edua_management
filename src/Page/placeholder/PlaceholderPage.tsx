import { Construction } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  phase?: string;
}

export function PlaceholderPage({ title, phase = 'Berikutnya' }: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 rounded-2xl bg-edua-navy-soft p-4 text-edua-navy dark:bg-slate-800 dark:text-blue-300">
        <Construction className="h-8 w-8" />
      </div>
      <span className="mb-2 rounded-full bg-edua-red-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-edua-red">
        {phase}
      </span>
      <h1 className="text-xl font-extrabold">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Modul ini sudah disiapkan arsitekturnya di <code className="font-mono text-xs">dokumentasi/task.md</code> dan
        migrasi SQL-nya di <code className="font-mono text-xs">api/migrations/</code>. Siap dikerjakan bertahap!
      </p>
    </div>
  );
}
