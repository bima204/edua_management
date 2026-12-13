export interface NavItem {
  labelId: string;
  labelEn: string;
  path: string;
  icon: string;
  phase?: string;
  ownerOnly?: boolean;
}

export interface NavGroup {
  groupId: string;
  groupEn: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    groupId: 'Utama',
    groupEn: 'Main',
    items: [
      { labelId: 'Dashboard', labelEn: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
      { labelId: 'To-do & Follow-up', labelEn: 'To-do & Follow-ups', path: '/todo', icon: 'CheckSquare', phase: 'Fase 2' },
    ],
  },
  {
    groupId: 'CRM & Pemasaran',
    groupEn: 'CRM & Marketing',
    items: [
      { labelId: 'Leads Pipeline', labelEn: 'Leads Pipeline', path: '/leads', icon: 'TrendingUp', phase: 'Fase 2' },
      { labelId: 'Intake Form Publik', labelEn: 'Public Intake Form', path: '/intake-form', icon: 'FileText', phase: 'Fase 2' },
    ],
  },
  {
    groupId: 'Akademik & Jadwal',
    groupEn: 'Academics & Schedule',
    items: [
      { labelId: 'Schedule Board', labelEn: 'Schedule Board', path: '/schedule-board', icon: 'Calendar', phase: 'Fase 2' },
      { labelId: 'Substitute Tutor', labelEn: 'Substitute Requests', path: '/substitutes', icon: 'Repeat', phase: 'Fase 2' },
      { labelId: 'Jurnal Mengajar', labelEn: 'Teaching Journal', path: '/journals', icon: 'BookOpen', phase: 'Fase 2' },
      { labelId: 'Ulasan & Libur', labelEn: 'Reviews & Holidays', path: '/reviews', icon: 'CheckSquare', phase: 'Fase 5' },
      { labelId: 'Master Akademik', labelEn: 'Academic Master', path: '/academic-master', icon: 'GraduationCap', phase: 'Fase 1' },
    ],
  },
  {
    groupId: 'Siswa & Guru',
    groupEn: 'Students & Tutors',
    items: [
      { labelId: 'Direktori Siswa', labelEn: 'Students', path: '/students', icon: 'Users', phase: 'Fase 2' },
      { labelId: 'Direktori Tutor', labelEn: 'Tutors', path: '/tutors', icon: 'UserCheck', phase: 'Fase 2' },
    ],
  },
  {
    groupId: 'Presensi Staf',
    groupEn: 'Staff Attendance',
    items: [
      { labelId: 'Presensi GPS Staf', labelEn: 'Staff GPS Attendance', path: '/gps-attendance', icon: 'MapPin', phase: 'Fase 2' },
    ],
  },
  {
    groupId: 'Keuangan & Akuntansi',
    groupEn: 'Finance & Accounting',
    items: [
      { labelId: 'Tagihan & Pembayaran', labelEn: 'Billing & Payments', path: '/billing', icon: 'CreditCard', phase: 'Fase 3' },
      { labelId: 'Paket & Kuota', labelEn: 'Packages & Quotas', path: '/packages', icon: 'FileText', phase: 'Fase 3' },
      { labelId: 'Penjualan Lain & Stok', labelEn: 'Other Income & Stock', path: '/other-income', icon: 'TrendingUp', phase: 'Fase 3' },
      { labelId: 'Payroll & Slip Gaji', labelEn: 'Payroll & Slips', path: '/payroll', icon: 'Wallet', phase: 'Fase 3' },
      { labelId: 'Jurnal & Buku Besar', labelEn: 'Journal & Ledger', path: '/accounting/journal', icon: 'Scale', phase: 'Fase 4' },
      { labelId: 'Laba Rugi & Neraca', labelEn: 'P&L & Balance Sheet', path: '/accounting/reports', icon: 'BarChart3', phase: 'Fase 4' },
    ],
  },
  {
    groupId: 'Pengaturan',
    groupEn: 'Settings',
    items: [
      { labelId: 'Akun Saya', labelEn: 'My Account', path: '/account', icon: 'Settings', phase: 'Fase 1' },
      { labelId: 'Integrasi & Cabang', labelEn: 'Ecosystem & Branches', path: '/ecosystem', icon: 'Settings', phase: 'Fase 5', ownerOnly: true },
      { labelId: 'Manajemen Pengguna', labelEn: 'Users & Security', path: '/users', icon: 'Users', phase: 'Fase 1', ownerOnly: true },
      { labelId: 'Branding & Words', labelEn: 'Branding & Words', path: '/settings', icon: 'Settings', phase: 'Fase 1', ownerOnly: true },
      { labelId: 'Audit Trail', labelEn: 'Audit Trail', path: '/audit-logs', icon: 'ShieldCheck', phase: 'Fase 1', ownerOnly: true },
    ],
  },
];
