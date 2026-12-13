# Inventarisasi Fitur Lengkap Platform **Westra** (`getwestra.com`)

> Sumber data: Audit langsung terhadap **48 screenshot PNG** di folder `westra/` (workspace demo `edu abim`, role `Admin`).

---

## 1. Navigasi & Struktur Menu

### Sidebar Kiri (Collapsible `<<`, Scroll Vertikal)
- Header studio: Logo / inisial + nama studio (`edu abim`).
- Footer sidebar: Toggle bahasa **`EN | ID`**, profil user (`abi / Admin`), tombol collapse sidebar, tombol Logout.

1. **Utama**
   - `Dashboard` / *Dasbor* (`/dashboard`)
   - `To-do` / *Tugas hari ini* (`/todo`)
2. **Pipeline**
   - `Leads` / *Prospek* (`/leads`)
   - `Lead sources` / *Sumber prospek* (`/lead-sources`)
   - `Intake form` / *Formulir pendaftaran* (`/intake-form`)
3. **CRM**
   - `Students` / *Murid* (`/students`)
   - `Student groups` / *Grup murid* (`/student-groups`)
   - `Custom fields` / *Kolom Khusus* (`/custom-fields`)
   - `Tutors` / *Guru* (`/teachers`)
4. **Scheduling / Penjadwalan**
   - `Board` / *Papan* (`/board`)
   - `Schedule` / *Jadwal* (`/schedule`)
   - `Recurring` / *Berulang* (`/recurring`)
   - `Holidays` / *Hari Libur* (`/holidays`)
   - `Reminders` / *Pengingat* (`/reminders`)
   - `Attendance` / *Kehadiran* (`/attendance`)
5. **Finance / Keuangan**
   - `Billing & Renewals` / *Penagihan & Perpanjangan* (`/enrollments`)
   - `Other income` / *Pendapatan lain* (`/income`)
6. **Reports / Laporan**
   - `Reports` / *Laporan* (`/reports`)
7. **Reviews / Ulasan**
   - `Student reviews` / *Ulasan murid* (`/report-cards/student-reviews`)
   - `Tutor reviews` / *Ulasan guru* (`/report-cards/teacher-reviews`)
8. **Studio**
   - `Packages` / *Paket* (`/packages`)
   - `Items & stock` / *Barang & stok* (`/items`)
   - `Subjects` / *Mata pelajaran* (`/instruments`)
   - `Locations` / *Lokasi* (`/locations`)
9. **Team / Tim**
   - `Users` / *Pengguna* (`/users`)
   - `Roles` / *Peran* (`/roles`)
   - `Announcements` / *Pengumuman* (`/announcements`)
   - `Integrations` / *Integrasi* (`/integrations`)
   - `Settings` / *Pengaturan* (`/settings`)

### Topbar Kanan (Floating Pill Container)
- **Global Search / Command Palette** (`Search...` / shortcut **`Ctrl + K`**)
- Tombol **Install App / PWA**
- Bantuan (`?` — Help Center)
- Toggle tema **Dark / Light Mode**
- Favorit / Bookmark
- Notifikasi

---

## 2. Rincian Fitur per Modul

### 2.1. Dashboard & To-do
- **Dashboard (`/dashboard`)**:
  - Tombol aksi cepat: `Edit dashboard`, `+ Book session`.
  - **Guided Onboarding Checklist (`Get your studio ready 0/6`)**: Add tutor → Add student → Create package → Give student a package → Book a session → Set up payments.
  - Shortcut pills: `Leads`, `Students`, `Board`, `Reminders`.
  - Panel `Today's lessons` dengan toggle `Only flagged`.
  - KPI: `Low-balance students`, `Expiring (14d)`, `Outstanding (Rp / unpaid)`, `Attendance (wk)`.
  - Ringkasan bawah: `This week` (Sessions, Completed, No-show rate, Odd attendance), `By location (wk)`, `By tutor (wk)`.
- **To-do (`/todo`)**:
  - Summary pills: `My to-dos`, `Follow-ups due`, `Trials`, `Reminders to send`.
  - 4 kartu interaktif: input tugas harian + tanggal/jam + toggle `Show done`, daftar follow-up jatuh tempo, jadwal trial hari ini/besok, antrean reminder.

### 2.2. Pipeline & CRM
- **Leads (`/leads`)**:
  - Banner tutorial `Watch how: Add a lead` + tombol `Guide me`.
  - Aksi: `Export data`, `+ Add lead`.
  - KPI: `Open leads`, `Overdue follow-ups`, `Conversion rate`, `Avg trial → enrol`.
  - Filter stage: `Open`, `All`, `New`, `Contacted`, `Trial scheduled`, `Trial done`, `Won`, `Lost`.
  - Kolom tabel: `Name`, `Phone`, `Follow-up`, `Stage`, `Actions`.
- **Lead Sources (`/lead-sources`)**:
  - Sumber default: `Referral`, `Walk In`, `Instagram`, `Website`, `Event`, `Others`.
  - Tambah, cari, filter, edit, hapus sumber.
- **Public Intake Form (`/intake-form`)**:
  - URL publik unik (`/intake/<token>`) tanpa login — otomatis masuk `Leads` dengan source `Website`.
  - Toggle `Accepting submissions`, `Open form`, `Share on WhatsApp`, `Regenerate link`.
  - Konfigurasi field: `Name` (required), `Phone/WhatsApp` (required), `Email`, `Message`.
  - Tampilan: toggle `Show logo`, background (`Plain`, `Brand colour`, `Photo` maks 4MB).
  - Live preview mockup ponsel (kode negara `+62`, checkbox `"WhatsApp Number"`).
- **Students (`/students`)**:
  - `Export data`, `Import data`, `+ Add student`, search, filters.
  - Kolom: `Name`, `Contact`, `Tags`, `Sessions`.
- **Student Groups (`/student-groups`)**:
  - Kohort tersimpan untuk booking kelas grup (`Name`, `Tutor`, `Members`, `Status`).
- **Custom Fields (`/custom-fields`)**:
  - Penambahan field kustom dinamis pada profil siswa (`Order`, `Label`, `Type`, `Options`).
- **Tutors (`/teachers`)**:
  - `Export data`, `Import data`, `+ Add tutor`, search, filters.
  - Kolom: `Name`, `Contact`, `Subjects`, `Status`.

### 2.3. Penjadwalan & Kehadiran
- **Board (`/board`)**:
  - Navigasi tanggal (`< Kamis · 10 Des 2026 >`, `Today`), search siswa, filter tutor.
  - Grouping view: `By location`, `By tutor`, `By time`.
  - Rentang view: `Day`, `Week`, `Month`.
  - KPI kartu status: `Scheduled`, `In session`, `Done`.
  - Tombol melayang `+ Book session`.
- **Schedule (`/schedule`)**:
  - Daftar sesi tabular (`When`, `Student`, `Subject`, `Tutor`, `Location`, `Status`), date range picker, preset `Today / Week / Month / All`, export.
- **Recurring (`/recurring`)**:
  - Slot mingguan berulang yang otomatis men-generate sesi (`Student`, `Slot`, `Tutor`, `Location`, `Status`).
- **Holidays (`/holidays`)**:
  - Kalender libur + tombol `Sync from Google` + `+ New holiday`.
- **Reminders (`/reminders`)**:
  - Antrean pengingat WhatsApp. Tab: `Students`, `Tutors`, `Payment due`, `Low on sessions`, `Birthdays`, toggle `Overdue only`.
- **Attendance (`/attendance`)**:
  - Toggle periode `This week` / `This month`.
  - KPI: `Attendance rate`, `No-show rate`, `Sessions`, **`At risk`** (tidak hadir 21+ hari).
  - Kolom: `Student`, `Attended`, `No-shows`, `Rate`, `Streak`, `Last visit`.

### 2.4. Keuangan & Inventaris
- **Billing & Renewals (`/enrollments`)**:
  - `Import balances`, `+ New enrollment`, KPI (`Expiring 14d`, `Low balance`, `Unpaid`, `Outstanding`).
  - Filter status, payment, paket. Kolom: `Student`, `Package`, `Sessions`, `Payment`, `Expiry`.
- **Other Income (`/income`)**:
  - Pencatatan penjualan non-paket (buku, seragam, biaya daftar, dll.), `Export CSV`, `+ Record sale`.
  - KPI: `Total received`, `Best seller`, `Sales (Average per sale)`, `Running low`.
- **Packages (`/packages`)**:
  - CRUD paket les (`Name`, `Instrument`, `Sessions`, `Validity`, `Price`, `Active`) + import/export.
- **Items & Stock (`/items`)**:
  - Stok barang non-les per lokasi + filter `Running low only`.
- **Subjects (`/instruments`)** & **Locations (`/locations`)**:
  - Master mata pelajaran dan lokasi fisik (`Physical`).

### 2.5. Laporan & Ulasan Dua Arah
- **Reports (`/reports`)**:
  1. `Tutor payroll & activity` (sesi, jam, dan opsional nominal bayaran tutor)
  2. `Student value & tenure` (masa bergabung & LTV siswa)
  3. `Lead funnel & stuck leads` (win rate & prospek mandek)
- **Student Reviews (`/report-cards/student-reviews`)** & **Tutor Reviews (`/report-cards/teacher-reviews`)**:
  - Sistem evaluasi dua arah terjadwal antara murid dan tutor dengan kustomisasi pertanyaan & cadence (`Due`, `Cadence`, `Status`, `Completed`).

### 2.6. Tim, Integrasi, & 10 Tab Pengaturan (`/settings`)
- **Users (`/users`)** & **Roles (`/roles`)**:
  - RBAC bawaan (`Admin` 22 modul, `Manager` 20 modul, `Tutor` Portal only, `Student` Portal only) + **`+ New role` kustom**.
- **Announcements (`/announcements`)**:
  - Banner pengumuman tertarget (semua / per role / per individu).
- **Integrations (`/integrations`)**:
  1. **Google Calendar** (*One-way push* — booking otomatis dikirim ke Google Calendar)
  2. **Connect your own AI** (koneksi akun Claude / ChatGPT untuk tanya data jadwal & siswa)
  3. **WhatsApp — Fonnte** (pengiriman reminder otomatis dari nomor pribadi)
- **10 Sub-Tab Settings**:
  1. `Studio & branding` (nama, negara, mata uang, timezone, logo, favicon, 3 warna brand, jam operasional)
  2. `Words` (**White-label terminology**: ubah istilah Student/Tutor/Session/Subject)
  3. `Attendance & payroll` (no-show policy, grace period menit, tarif/share tutor per sesi atau paket)
  4. `Leads` (aturan auto-convert Won, trial score card, stuck lead 7 hari, auto-loss, template WA)
  5. `Reminders` (6 kartu konfigurasi pengingat otomatis)
  6. `Portal` (portal tutor/murid, batas jam request reschedule, kode akses 6 digit orang tua)
  7. `Payments` (upload gambar QRIS statis, daftar rekening bank manual, catatan bayar)
  8. `Report cards` (enable/disable + kelola pertanyaan)
  9. `Front page` (page builder publik `/studio/<slug>`, 5 layout, 4 header background, pilihan 10 font self-hosted, live preview)
  10. `Front desk / Kiosk` (mode tablet check-in ber-PIN dengan privasi layar publik)

### 2.7. Mobile / PWA & Profil
- **PWA**: Modal install `"Pasang Westra di perangkat kamu"` (layar penuh & notifikasi). Performa uji mobile: LCP `0.812s`, Page Load `0.598s`.
- **My Profile (`/profile`)**: Nama, email, telepon `+62`, tanggal lahir, timezone, ubah kata sandi.

---

## 3. Indikasi Tech Stack Westra
- Frontend modern berbasis komponen ala **React / Next.js + Tailwind CSS + shadcn/ui + Lucide Icons**.
- Self-hosted fonts, multi-tenant SaaS architecture, PWA installable.
- Integrasi pihak ketiga: Fonnte (WA), Google Calendar (one-way push), Claude/ChatGPT connector.
