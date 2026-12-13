import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Command } from 'lucide-react';
import { NAV_GROUPS } from '@/lib/navigation';
import { useLanguage } from '@/services/languageContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { lang } = useLanguage();

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const flatItems = NAV_GROUPS.flatMap((g) =>
    g.items.map((item) => ({
      ...item,
      group: lang === 'id' ? g.groupId : g.groupEn,
      label: lang === 'id' ? item.labelId : item.labelEn,
    }))
  );

  const filtered = flatItems.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.group.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-24 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <Search className="h-4 w-4 text-edua-navy dark:text-blue-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'id' ? 'Cari menu atau modul EduA...' : 'Search menus or modules...'}
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <kbd className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              {lang === 'id' ? 'Menu tidak ditemukan.' : 'No menu found.'}
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-edua-navy-soft hover:text-edua-navy dark:hover:bg-slate-800 dark:hover:text-blue-300"
              >
                <div>
                  <div className="font-medium">{item.label}</div>
                  <div className="text-xs text-slate-400">{item.group}</div>
                </div>
                <ArrowRight className="h-4 w-4 opacity-50" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60">
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3" /> EduA Quick Jump
          </span>
          <span>Ctrl + K • Sidebar Ctrl + B</span>
        </div>
      </div>
    </div>
  );
}
