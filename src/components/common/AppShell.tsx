import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, TrendingUp, FileText, Calendar, Repeat,
  BookOpen, GraduationCap, Users, UserCheck, Tablet, MapPin, CreditCard,
  Wallet, Scale, BarChart3, Settings, ShieldCheck, PanelLeftClose,
  PanelLeftOpen, Search, Sun, Moon, Bell, LogOut, ChevronDown, Building2, Eye,
} from 'lucide-react';
import { NAV_GROUPS } from '@/lib/navigation';
import { api } from '@/services/api';
import { useTheme } from '@/services/themeContext';
import { useLanguage } from '@/services/languageContext';
import { useAuth } from '@/services/authContext';
import { CommandPalette } from './CommandPalette';

const ICONS: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard, CheckSquare, TrendingUp, FileText, Calendar, Repeat,
  BookOpen, GraduationCap, Users, UserCheck, Tablet, MapPin, CreditCard,
  Wallet, Scale, BarChart3, Settings, ShieldCheck,
};

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState<boolean>(
    () => localStorage.getItem('edua_sidebar_collapsed') === 'true'
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState<Array<{ id: string; title: string; subtitle: string; path: string; tone: 'red' | 'amber' | 'navy' }>>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [branches, setBranches] = useState<Array<{ id: number; kode: string; nama: string }>>([]);
  const [activeBranch, setActiveBranch] = useState<string>(() => localStorage.getItem('edua_active_branch') || 'all');
  const location = useLocation();

  const loadNotifications = () => {
    api
      .get('/todo')
      .then((res) => {
        const items: Array<{ id: string; title: string; subtitle: string; path: string; tone: 'red' | 'amber' | 'navy' }> = [];
        for (const p of res.data.pengganti || []) {
          items.push({
            id: `sub-${p.id}`,
            title: `Menunggu pengganti: ${p.nama_mapel}`,
            subtitle: `${p.nama_tutor_asal} — ${p.alasan}`,
            path: '/substitutes',
            tone: 'red',
          });
        }
        for (const t of res.data.tagihan || []) {
          items.push({
            id: `inv-${t.id}`,
            title: `Tagihan belum lunas: ${t.nama_siswa}`,
            subtitle: `${t.nomor_tagihan}`,
            path: '/billing',
            tone: 'amber',
          });
        }
        for (const l of res.data.prospek || []) {
          items.push({
            id: `lead-${l.id}`,
            title: `Follow-up prospek: ${l.nama_lengkap}`,
            subtitle: `${l.telepon} • ${l.tahap}`,
            path: '/leads',
            tone: 'navy',
          });
        }
        setNotifs(items);
      })
      .catch(() => {});
  };

  useEffect(() => {
    api.get('/cabang').then((r) => {
      const list = r.data.cabang || [];
      setBranches(list);
      if (isOwner && list.length > 0 && (!activeBranch || activeBranch === 'all')) {
        const firstId = String(list[0].id);
        localStorage.setItem('edua_active_branch', firstId);
        setActiveBranch(firstId);
      }
    }).catch(() => {});
    loadNotifications();
  }, [location.pathname, activeBranch]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    localStorage.setItem('edua_active_branch', activeBranch);
  }, [activeBranch]);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = { Utama: true };
    for (const g of NAV_GROUPS) {
      if (g.items.some((i) => i.path === window.location.pathname)) {
        init[g.groupId] = true;
      }
    }
    return init;
  });

  // Auto-buka grup dropdown yang berisi halaman aktif
  useEffect(() => {
    const activeGroup = NAV_GROUPS.find((g) => g.items.some((i) => i.path === location.pathname));
    if (activeGroup) {
      setOpenGroups((prev) => (prev[activeGroup.groupId] ? prev : { ...prev, [activeGroup.groupId]: true }));
    }
  }, [location.pathname]);

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };
  const { mode, toggleTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const { user, logout } = useAuth();
  const isOwner = user?.roleSlug === 'owner';
  const initials = (user?.fullName || 'OW')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    localStorage.setItem('edua_sidebar_collapsed', String(collapsed));
  }, [collapsed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setCollapsed((prev) => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside
        className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="brand-header flex min-h-[72px] items-center border-b border-slate-100 px-3.5 py-3.5 dark:border-slate-800">
          <div className={`flex items-center gap-3 overflow-hidden ${collapsed ? 'mx-auto' : ''}`}>
            <div className="brand-logo flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] p-1">
              <img
                src="/logo-edua.png"
                alt="EduA Indonesia"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="h-full w-full object-contain"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="truncate text-sm font-extrabold tracking-tight text-edua-navy dark:text-white">
                  Edu<span className="text-edua-red">A</span>{' '}
                  <span className="brand-title-rest">Management</span>
                </div>
                <div className="brand-subtitle truncate text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Indonesia • Pusat
                </div>
              </div>
            )}
          </div>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-2.5 py-3">
          {/* Menu Paling Atas khusus Owner: Dashboard Keseluruhan Cabang */}
          {isOwner && (
            <div className="mb-1">
              <NavLink
                to="/owner"
                title={collapsed ? 'Dashboard Owner' : undefined}
                className={({ isActive }) =>
                  `flex items-center rounded-xl text-sm font-medium transition ${
                    collapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2'
                  } ${
                    isActive
                      ? 'bg-edua-navy text-white shadow-sm shadow-edua-navy/25'
                      : 'text-slate-600 hover:bg-edua-navy-soft hover:text-edua-navy dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                <Building2 className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate">Dashboard Owner</span>}
              </NavLink>
            </div>
          )}

          {NAV_GROUPS.map((group, idx) => {
            const visibleItems = group.items.filter((i) => !i.ownerOnly || isOwner);
            if (visibleItems.length === 0) return null;
            const isMain = group.groupId === 'Utama';
            const isOpen = isMain || collapsed || !!openGroups[group.groupId];
            const hasActiveChild = visibleItems.some((i) => i.path === location.pathname);

            return (
              <div key={group.groupId} className={idx > 0 ? 'mt-2 border-t border-slate-100 pt-2 dark:border-slate-800' : ''}>
                {!collapsed && !isMain && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.groupId)}
                    className={`mb-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[11px] font-bold uppercase tracking-wider transition ${
                      hasActiveChild
                        ? 'text-edua-navy dark:text-blue-300'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">{lang === 'id' ? group.groupId : group.groupEn}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}

                {!collapsed && isMain && (
                  <div className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {lang === 'id' ? group.groupId : group.groupEn}
                  </div>
                )}

                {isOpen && (
                  <ul className={`space-y-0.5 ${!collapsed && !isMain ? 'ml-2 border-l border-slate-200 pl-2 dark:border-slate-700' : ''}`}>
                    {visibleItems.map((item) => {
                      const Icon = ICONS[item.icon] || LayoutDashboard;
                      const label = lang === 'id' ? item.labelId : item.labelEn;
                      return (
                        <li key={item.path}>
                          <NavLink
                            to={item.path}
                            end={item.path === '/'}
                            title={collapsed ? label : undefined}
                            className={({ isActive }) =>
                              `flex items-center rounded-xl text-sm font-medium transition ${
                                collapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2'
                              } ${
                                isActive
                                  ? 'bg-edua-navy text-white shadow-sm shadow-edua-navy/25'
                                  : 'text-slate-600 hover:bg-edua-navy-soft hover:text-edua-navy dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                              }`
                            }
                          >
                            <Icon className="h-[18px] w-[18px] shrink-0" />
                            {!collapsed && <span className="truncate">{label}</span>}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-2.5 dark:border-slate-800">
          {!collapsed && (
            <div className="mb-2 flex items-center justify-between rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-800">
              <button
                onClick={() => setLang('id')}
                className={`flex-1 rounded-lg py-1 transition ${
                  lang === 'id' ? 'bg-white text-edua-navy shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'
                }`}
              >
                ID
              </button>
              <button
                onClick={() => setLang('en')}
                className={`flex-1 rounded-lg py-1 transition ${
                  lang === 'en' ? 'bg-white text-edua-navy shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            title={lang === 'id' ? 'Tutup Sidebar' : 'Collapse Sidebar'}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && <span>{lang === 'id' ? 'Tutup Sidebar' : 'Collapse'}</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/85 px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex w-full max-w-sm items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-500 transition hover:border-edua-navy/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              {lang === 'id' ? 'Cari menu, siswa, tutor, invoice...' : 'Search menus, students, tutors...'}
            </span>
          </button>

          <div className="ml-4 flex items-center gap-2">
            {isOwner ? (
              branches.length > 0 && (
                <select
                  value={location.pathname === '/owner' ? 'all' : activeBranch === 'all' ? String(branches[0].id) : activeBranch}
                  disabled={location.pathname === '/owner'}
                  onChange={(e) => {
                    const next = e.target.value;
                    localStorage.setItem('edua_active_branch', next);
                    setActiveBranch(next);
                  }}
                  title={
                    location.pathname === '/owner'
                      ? 'Dashboard Owner menampilkan seluruh cabang. Pindah ke Dashboard admin untuk pilih cabang.'
                      : 'Pilih Cabang'
                  }
                  aria-label="Pilih Cabang"
                  className="hidden rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-edua-navy outline-none focus:border-edua-navy disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300 md:block"
                >
                  {location.pathname === '/owner' && <option value="all">Semua Cabang</option>}
                  {branches.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.nama}
                    </option>
                  ))}
                </select>
              )
            ) : (
              <span className="hidden rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 md:inline-block">
                {user?.branchName || 'Pusat'}
              </span>
            )}
            <button
              onClick={toggleTheme}
              title={
                mode === 'light'
                  ? 'Mode Terang — klik untuk Mode Hangat (Perlindungan Mata)'
                  : mode === 'warm'
                    ? 'Mode Hangat (Perlindungan Mata) — klik untuk Mode Gelap'
                    : 'Mode Gelap — klik untuk Mode Terang'
              }
              className={`rounded-xl border p-2 transition ${
                mode === 'warm'
                  ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {mode === 'dark' ? (
                <Moon className="h-4 w-4 text-blue-300" />
              ) : mode === 'warm' ? (
                <Eye className="h-4 w-4 text-amber-700" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
            </button>
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  if (!notifOpen) loadNotifications();
                }}
                title="Notifikasi"
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {notifs.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-edua-red px-1 text-[10px] font-bold text-white">
                    {notifs.length > 9 ? '9+' : notifs.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Notifikasi ({notifs.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/todo');
                      }}
                      className="text-[11px] font-semibold text-edua-navy hover:underline dark:text-blue-300"
                    >
                      Lihat semua
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifs.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-400">
                        Tidak ada notifikasi baru.
                      </div>
                    ) : (
                      notifs.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.path);
                          }}
                          className="flex w-full items-start gap-2.5 px-4 py-3 text-left text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <span
                            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                              n.tone === 'red'
                                ? 'bg-edua-red'
                                : n.tone === 'amber'
                                  ? 'bg-amber-500'
                                  : 'bg-edua-navy dark:bg-blue-400'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-slate-800 dark:text-slate-100">{n.title}</div>
                            <div className="truncate text-[11px] text-slate-400">{n.subtitle}</div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="ml-1 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-edua-navy text-xs font-bold text-white">
                {initials}
              </div>
              <div className="hidden leading-tight sm:block">
                <div className="text-xs font-semibold">{user?.fullName || 'Owner'}</div>
                <div className="text-[10px] text-slate-500">{user?.email || 'owner@edua.id'}</div>
              </div>
            </div>
            <button
              onClick={logout}
              title={lang === 'id' ? 'Keluar' : 'Logout'}
              className="rounded-xl border border-slate-200 p-2 text-edua-red transition hover:bg-edua-red-soft dark:border-slate-700 dark:hover:bg-red-950/50"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          <div key={`${location.pathname}-${activeBranch}`} className="page-enter">
            {children}
          </div>
        </main>

        <footer className="border-t border-slate-200 px-6 py-3 text-center text-xs text-slate-400 dark:border-slate-800">
          © 2026 <span className="font-semibold text-edua-navy dark:text-blue-400">EduA Indonesia</span> — Platform Manajemen Bimbingan Belajar Terpadu
        </footer>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
