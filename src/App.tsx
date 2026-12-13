import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/services/themeContext';
import { LanguageProvider } from '@/services/languageContext';
import { AuthProvider, useAuth } from '@/services/authContext';
import { AppShell } from '@/components/common/AppShell';
import { DashboardPage } from '@/Page/dashboard/DashboardPage';
import { LoginPage } from '@/Page/auth/LoginPage';
import { AcademicMasterPage } from '@/Page/master/AcademicMasterPage';
import { AuditLogPage } from '@/Page/settings/AuditLogPage';
import { PlaceholderPage } from '@/Page/placeholder/PlaceholderPage';
import { NAV_GROUPS } from '@/lib/navigation';

const IMPLEMENTED_PATHS = new Set(['/', '/academic-master', '/audit-logs']);

function ProtectedApp() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-edua-navy dark:bg-slate-950 dark:text-blue-300">
        Memuat EduA Management...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const placeholderRoutes = NAV_GROUPS.flatMap((g) => g.items).filter(
    (i) => !IMPLEMENTED_PATHS.has(i.path)
  );

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/academic-master" element={<AcademicMasterPage />} />
        <Route path="/audit-logs" element={<AuditLogPage />} />
        {placeholderRoutes.map((item) => (
          <Route
            key={item.path}
            path={item.path}
            element={<PlaceholderPage title={item.labelId} phase={item.phase} />}
          />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/*" element={<ProtectedApp />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
