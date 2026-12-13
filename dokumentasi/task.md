# Task List Pembangunan Platform **EduA Management**

> Stack utama: **Single Monorepo (sesuai [tech.md](./tech.md)) — React 19 + TypeScript + Vite 6 + Tailwind v4 (`@tailwindcss/vite`) + Axios + Lucide + Framer Motion + Recharts (`src/`) & Express 4 ESM (`api/`) + MySQL/MariaDB (XAMPP & phpMyAdmin, `mysql2/promise`)**.
> Acuan spesifikasi: [edu a management.md](./edu%20a%20management.md) | [fitur westra.md](./fitur%20westra.md) | [ebimbel.md](./ebimbel.md) | [kekurangan westra dan ebimbel.md](./kekurangan%20westra%20dan%20ebimbel.md)

---

## Fase 0 — Persiapan & Desain Database MySQL (XAMPP / phpMyAdmin)
- [x] Setup struktur monorepo sesuai `tech.md` (tanpa folder `frontend/` & `backend/` — pakai `src/`, `api/`, `app.js`, `public/`, `concurrently` port `5173` & `5001`)
- [x] Jalankan **XAMPP (Apache & MySQL)** dan buat database baru `edua_management` via **phpMyAdmin** (collation `utf8mb4_unicode_ci`, storage engine **`InnoDB`** wajib agar mendukung ACID Transaction & Foreign Key)
- [x] Siapkan `api/migrations/01_init_schema.sql` & `api/migrations/02_seed_initial_data.sql` (**nama tabel & kolom 100% Bahasa Indonesia**) dan koneksi `.env` di root (`DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASS=`, `DB_NAME=edua_management`)
- [x] Rancang & migrasikan skema SQL (MySQL/MariaDB) ke XAMPP phpMyAdmin — **30 tabel InnoDB aktif** (`01_init_schema.sql`, `02_seed_initial_data.sql`, `03_add_remaining_modules.sql`), semua nominal uang pakai **`DECIMAL(15,2)`**:
  - [x] Fondasi: `cabang`, `pengguna`, `peran`, `izin_peran`, `log_audit`, `pengaturan_aplikasi`
  - [x] CRM & Akademik: `sumber_prospek`, `prospek`, `tahun_ajaran`, `mata_pelajaran`, `program_belajar`, `paket_belajar`, `siswa`, `tutor`
  - [x] Jadwal & Substitute: `sesi_kelas`, `pengajuan_pengganti`
  - [x] Presensi: `area_presensi`
  - [x] Keuangan: `pendaftaran_paket`, `tagihan`, `pembayaran`
  - [x] Payroll & Akuntansi: `komponen_gaji`, `bagan_akun`, `jurnal_umum`, `detail_jurnal`
  - [x] Modul Lanjutan: `barang_inventaris`, `penjualan_lain`, `hari_libur`, `ulasan_sesi`, `presensi_pegawai`, `pengumuman`
- [x] Tambahkan MySQL/InnoDB constraints anti-bug (ditambah validasi transaksi di backend untuk kompatibilitas MariaDB versi XAMPP lama):
  - [x] `CHECK (total_debet = total_kredit AND total_debet > 0)` pada `jurnal_umum` (plus *strict check* di controller transaksi API)
  - [x] `UNIQUE (cabang_id, label)` pada `tahun_ajaran`
  - [x] `UNIQUE (referensi_gateway)` pada `pembayaran` (idempotent webhook)
- [x] Buat seed data awal (`api/migrations/02_seed_initial_data.sql` + auto-seed akun `admin@edua.id` / `admin123` di `api/controllers/authController.js`)

---

## Fase 1 — Foundation UI, Design System EduA, Auth & Master Data
- [x] Setup **Tailwind CSS v4 (`@tailwindcss/vite`) + Axios + Lucide Icons + Framer Motion + Recharts**
- [x] Implementasikan token warna resmi dari `logo edu a.jpeg`:
  - [x] Primary Royal Navy: `#203989` (hover `#163184`, soft `#EEF1FA`)
  - [x] Accent Crimson Red: `#E41A2C` (hover `#E31225`, soft `#FDF0F1`)
  - [x] Semantic status (`#10B981`, `#F59E0B` teks gelap) & Light/Dark mode kontras WCAG AA
- [x] Setup font **`Plus Jakarta Sans`** (UI/heading) & **`JetBrains Mono` / `tabular-nums`** (angka akuntansi)
- [x] Pasang aset `public/logo-edua.jpeg` + fallback aman (bebas *broken image*)
- [x] Bangun **App Shell & Navigasi** (`src/components/common/AppShell.tsx`):
  - [x] 7 grup menu sidebar rapi (tanpa teks terpotong `...`)
  - [x] **Collapsible Sidebar (`Ctrl + B`)** + divider grup & tooltip saat collapsed + simpan preferensi di `localStorage`
  - [x] **Global Command Palette (`Ctrl + K`)** untuk loncat cepat ke menu/modul
  - [x] Topbar (search, toggle tema Dark/Light, notifikasi, profil user, toggle **`ID | EN`**)
- [x] Buat utilitas format lokal Indonesia global (`src/lib/format.ts`: `dd/mm/yyyy`, 24 jam, `Rp` dinamis — **tanpa hardcoded `$` atau `mm/dd/yyyy`**)
- [x] Siapkan endpoint dasar `api/` (`GET /api/health`, `POST /api/auth/login`, `GET /api/dashboard/summary`, `GET /api/master/overview`) + entry point cPanel `app.js`
- [x] Setup **Auth & RBAC** di Frontend:
  - [x] Halaman Login (`src/Page/auth/LoginPage.tsx`), Logout, Proteksi Route (`AuthContext`), **Ganti Password** (`src/Page/settings/UsersPage.tsx`)
  - [ ] Middleware permission per modul (`view/create/update/delete/approve/export`)
  - [x] **Audit Trail** (`log_audit` — service `auditLogger.js` + halaman `AuditLogPage.tsx`, mencatat user, aksi, diff JSON, browser, OS, IP)
- [x] Setup upload file statis via **Multer** ke `api/static/uploads/` (`POST /api/upload`, sesuai `tech.md`)
- [x] Modul **Master Data** (CRUD penuh di UI + API):
  - [x] Unit / Cabang (`cabang`) & Pengaturan Branding/Terminologi (`Words` — `src/Page/settings/SettingsPage.tsx`)
  - [x] Tahun Ajaran, Mata Pelajaran, Program Belajar (+ honor default tutor), view CoA & Area Presensi GPS (`src/Page/master/AcademicMasterPage.tsx`)
  - [x] Paket Belajar & Kuota Sesi (`src/Page/finance/PackagesPage.tsx`) & Manajemen Pengguna + Ganti Password + Show/Hide Eye (`src/Page/settings/UsersPage.tsx`)

---

## Fase 2 — CRM, Direktori Siswa/Guru, Penjadwalan & Presensi Hibrida
- [x] **CRM & Akuisisi Siswa**:
  - [x] `Lead Sources` terhubung ke `sumber_prospek` (read & dropdown di Leads Pipeline)
  - [x] `Leads Pipeline` (`src/Page/crm/LeadsPage.tsx` — stage: Baru → Dihubungi → Jadwal Trial → Selesai Trial → Bergabung / Batal, KPI, **1-klik konversi Prospek → Siswa ACID transaction**)
  - [x] **Public Intake Form** tanpa login (`/daftar` publik + `/intake-form` admin config, live preview HP, **sinkron penuh semua toggle termasuk `Minat Mata Pelajaran` — fix bug Westra!**, tombol share WhatsApp)
  - [x] `To-do & Follow-up Hub` harian (`src/Page/dashboard/TodoPage.tsx` — prospek aktif, substitute pending, & tagihan jatuh tempo)
- [x] **Direktori Siswa & Tutor**:
  - [x] CRUD Siswa (`src/Page/people/StudentsPage.tsx` — search, filter status, kode akses wali 6 digit, audit log) *(menyusul: Grup Siswa, Custom Fields, Import/Export CSV)*
  - [x] CRUD Tutor (`src/Page/people/TutorsPage.tsx` — status kepegawaian Tetap / Kontrak / Tidak Tetap, tarif per sesi, toggle aktif, audit log)
- [ ] **Penjadwalan Interaktif**:
  - [x] **Schedule Board** (`src/Page/schedule/ScheduleBoardPage.tsx` — grouping `Semua / Per Tutor / Per Ruang`, anti-bentrok jadwal tutor, auto-tarif honor)
  - [x] Daftar Jadwal + update status (`terjadwal`, `berlangsung`, `selesai`, `tidak_hadir`, `izin`, `dibatalkan`)
  - [ ] **Recurring Schedules** otomatis sesuai paket siswa
  - [x] **Hari Libur (`Holidays`)** (`src/Page/schedule/ReviewsAndHolidaysPage.tsx` — tabel `hari_libur` aktif)
- [x] **Substitute Tutor Workflow (Fitur Pembeda #1)** (`src/Page/schedule/SubstituteRequestsPage.tsx`):
  - [x] Pengajuan izin tutor / penandaan sesi butuh pengganti
  - [x] Pemilihan tutor pengganti (otomatis filter agar tidak sama dengan tutor aktif)
  - [x] Status alur: `menunggu` → `selesai` / `ditolak` (memperbarui `tutor_aktual_id` dalam **1 transaksi InnoDB**)
  - [x] **Live Rekap Honor Tutor** (Honor Awal vs Honor Aktual + Selisih otomatis!) + Audit Trail lengkap
- [ ] **Presensi Hibrida**:
  - [x] **Front-Desk Kiosk Mode** (`src/Page/attendance/KioskPage.tsx` — numpad 6 digit kode akses wali, **privasi layar publik**: hanya nama depan, jam, & tutor)
  - [x] **GPS Geofencing Staf/Tutor** (`src/Page/attendance/GpsAttendancePage.tsx` — validasi jarak **Haversine** real-time terhadap `area_presensi`) *(menyusul: tombol massal LOCK/UNLOCK & selfie)*
  - [ ] Tombol massal **`Default: LOCK` / `TEMP: UNLOCK`** & modul **Presensi Khusus** (dinas luar / izin)
  - [x] **Jurnal Mengajar Digital** (`src/Page/schedule/TeachingJournalPage.tsx` — catatan topik, evaluasi materi & tandai sesi `selesai`)

---

## Fase 3 — Keuangan, Payment Gateway & Dynamic Payroll
- [x] **Paket, Enrollment & Tagihan** (`src/Page/finance/PackagesPage.tsx` & `BillingPage.tsx`):
  - [x] `Billing & Renewals` (saldo kuota sesi, expiry, auto-terbit tagihan saat enroll)
  - [x] Riwayat tagihan & pembayaran per siswa (tampil juga di `/portal`)
- [ ] **Pembayaran Digital & Manual**:
  - [ ] Integrasi **Payment Gateway** (Midtrans / Xendit) *(menunggu API key eksternal)*
  - [ ] **Webhook Idempotent** *(menunggu API key eksternal)*
  - [x] Pencatatan & verifikasi pembayaran + **Auto-Jurnal Double-Entry** + upload via Multer
- [x] **Other Income & Inventaris** (`src/Page/finance/OtherIncomePage.tsx`):
  - [x] CRUD barang/modul/buku/seragam + alert `Stok Menipis` (`stok <= batas_minimum`)
  - [x] Pencatatan penjualan non-paket + **auto-potong stok + Auto-Jurnal `4-10201`** + **Export Excel**
- [ ] **Kas & Bank**:
  - [ ] Saldo Awal, Kas Masuk, Kas Keluar, Transfer Kas antar-rekening
  - [ ] **Validasi peringatan saldo kas negatif**
- [x] **Dynamic Payroll Engine + Auto-Reallocation Substitute** (`src/Page/finance/PayrollPage.tsx`):
  - [x] Tabel `komponen_gaji` tersedia + kalkulasi otomatis per bulan dari `sesi_kelas.tutor_aktual_id` (honor Substitute otomatis pindah ke slip tutor pengganti!)
  - [x] **`Bayar & Auto-Jurnal`**: pemisahan otomatis akun beban (`5-10101` Tetap vs `5-10102` Tidak Tetap — fix bug eBimbel!) + `Cetak Rekap` (`window.print()`)

---

## Fase 4 — Akuntansi Double-Entry Anti-Bug & Dashboard Eksekutif
- [x] **Chart of Accounts (CoA)** 3 level (`Header` / `Non-Header`, `saldo_normal`) — live di `bagan_akun`
- [x] **Automated Double-Entry Journal Posting Engine** (`api/controllers/financeController.js`):
  - [x] Auto-posting jurnal seimbang saat pembayaran tagihan siswa (`DEBET: Kas/Bank/Gateway`, `KREDIT: Pendapatan Jasa Bimbel`)
  - [x] Enforced MySQL **InnoDB transaction** (`START TRANSACTION ... COMMIT / ROLLBACK`) + invariant check `SUM(debet) = SUM(kredit)` di SQL & backend
  - [x] Form `+ Jurnal Manual` (`src/Page/finance/AccountingJournalPage.tsx`) untuk beban operasional, gaji, & penyesuaian
- [x] **Laporan Keuangan Resmi (Single Source of Truth)** (`src/Page/finance/AccountingReportsPage.tsx`):
  - [x] **Jurnal Umum** (nomor referensi unik `JRN-...`)
  - [x] **Buku Besar** (`Ledger` dengan saldo berjalan per akun)
  - [x] **Laba Rugi** (**filter `Tanggal Awal` & `Tanggal Akhir` lengkap — fix bug eBimbel!**)
  - [x] **Neraca** (2 kolom Aset vs Pasiva, indikator `BALANCE` otomatis, 100% sinkron!)
  - [x] **Arus Kas/Bank** (Kas Masuk, Kas Keluar, Arus Kas Bersih + sheet Excel) *(menyusul: Perubahan Modal)*
  - [x] Export Excel (`.xlsx` via SheetJS — **3 sheet**: `Laba Rugi`, `Neraca`, & `Arus Kas`) + `Export Excel` & `Cetak Rekap` di Payroll
- [x] **Dashboard Eksekutif & Operasional**:
  - [x] Grafik **Recharts** live dari `jurnal_umum` + `detail_jurnal` (tren pemasukan vs beban 6 bulan terakhir)
  - [x] KPI real-time (siswa aktif, tutor aktif, leads terbuka, sesi hari ini, pengajuan substitute, tunggakan aktif)

---

## Fase 5 — Ekosistem, Portal, Integrasi & Final QA
- [ ] **WhatsApp Gateway Multi-Vendor** (Fonnte adapter + Template Notif per event: daftar, h-1 jadwal, tagihan, bayar lunas, slip gaji, ultah)
- [x] **Two-Way Reviews** (`src/Page/schedule/ReviewsAndHolidaysPage.tsx` — evaluasi rating 1–5 Siswa ↔ Tutor di tabel `ulasan_sesi`)
- [x] **Portal Mandiri** (`src/Page/portal/StudentPortalPage.tsx` di `/portal` — cek jadwal, catatan belajar, & tagihan pakai kode akses wali 6 digit)
- [ ] **Google Calendar Two-Way Sync** & **Front Page Builder** publik *(menunggu API key Google)*
- [ ] **AI Assistant** *(menunggu API key Gemini/Claude/OpenAI)*
- [ ] **Guided Onboarding 6 Langkah** + **PWA Install Prompt**
- [x] **QA & Anti-Bug Smoke Test**:
  - [x] Automated smoke test `api/test-system.js` (**30 tabel aktif, jurnal 100% seimbang, 0 duplikat tahun ajaran**)
  - [x] Zero broken image, zero hardcoded `$`/`mm/dd/yyyy`, show/hide password eye di semua form sandi, build produksi Vite 0 error
