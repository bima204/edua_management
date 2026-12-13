import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/services/themeContext';
import { LanguageProvider } from '@/services/languageContext';
import { AuthProvider, useAuth } from '@/services/authContext';
import { AppShell } from '@/components/common/AppShell';
import { DashboardPage } from '@/Page/dashboard/DashboardPage';
import { OwnerDashboardPage } from '@/Page/dashboard/OwnerDashboardPage';
import { TodoPage } from '@/Page/dashboard/TodoPage';
import { LoginPage } from '@/Page/auth/LoginPage';
import { AcademicMasterPage } from '@/Page/master/AcademicMasterPage';
import { AuditLogPage } from '@/Page/settings/AuditLogPage';
import { SettingsPage } from '@/Page/settings/SettingsPage';
import { UsersPage } from '@/Page/settings/UsersPage';
import { EcosystemPage } from '@/Page/settings/EcosystemPage';
import { AccountPage } from '@/Page/settings/AccountPage';
import { StudentsPage } from '@/Page/people/StudentsPage';
import { TutorsPage } from '@/Page/people/TutorsPage';
import { LeadsPage } from '@/Page/crm/LeadsPage';
import { IntakeFormPage } from '@/Page/crm/IntakeFormPage';
import { PublicDaftarPage } from '@/Page/crm/PublicDaftarPage';
import { ScheduleBoardPage } from '@/Page/schedule/ScheduleBoardPage';
import { SubstituteRequestsPage } from '@/Page/schedule/SubstituteRequestsPage';
import { TeachingJournalPage } from '@/Page/schedule/TeachingJournalPage';
import { BillingPage } from '@/Page/finance/BillingPage';
import { AccountingJournalPage } from '@/Page/finance/AccountingJournalPage';
import { AccountingReportsPage } from '@/Page/finance/AccountingReportsPage';
import { PayrollPage } from '@/Page/finance/PayrollPage';
import { PackagesPage } from '@/Page/finance/PackagesPage';
import { OtherIncomePage } from '@/Page/finance/OtherIncomePage';
import { ReviewsAndHolidaysPage } from '@/Page/schedule/ReviewsAndHolidaysPage';
import { GpsAttendancePage } from '@/Page/attendance/GpsAttendancePage';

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

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route
          path="/owner"
          element={user.roleSlug === 'owner' ? <OwnerDashboardPage /> : <Navigate to="/" replace />}
        />
        <Route path="/todo" element={<TodoPage />} />
        <Route path="/leads" element={<LeadsPage />} />
        <Route path="/intake-form" element={<IntakeFormPage />} />
        <Route path="/schedule-board" element={<ScheduleBoardPage />} />
        <Route path="/substitutes" element={<SubstituteRequestsPage />} />
        <Route path="/journals" element={<TeachingJournalPage />} />
        <Route path="/reviews" element={<ReviewsAndHolidaysPage />} />
        <Route path="/academic-master" element={<AcademicMasterPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/tutors" element={<TutorsPage />} />
        <Route path="/gps-attendance" element={<GpsAttendancePage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/other-income" element={<OtherIncomePage />} />
        <Route path="/payroll" element={<PayrollPage />} />
        <Route path="/accounting/journal" element={<AccountingJournalPage />} />
        <Route path="/accounting/reports" element={<AccountingReportsPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/ecosystem" element={user.roleSlug === 'owner' ? <EcosystemPage /> : <Navigate to="/" replace />} />
        <Route path="/users" element={user.roleSlug === 'owner' ? <UsersPage /> : <Navigate to="/" replace />} />
        <Route path="/settings" element={user.roleSlug === 'owner' ? <SettingsPage /> : <Navigate to="/" replace />} />
        <Route path="/audit-logs" element={user.roleSlug === 'owner' ? <AuditLogPage /> : <Navigate to="/" replace />} />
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
              <Route path="/daftar" element={<PublicDaftarPage />} />
              <Route path="/*" element={<ProtectedApp />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
