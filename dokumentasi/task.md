# Task List Pembangunan Platform **EduA Management**

> Stack utama: **Single Monorepo (sesuai [tech.md](./tech.md)) — React 19 + TypeScript + Vite 6 + Tailwind v4 (`@tailwindcss/vite`) + Axios + Lucide + Framer Motion + Recharts (`src/`) & Express 4 ESM (`api/`) + MySQL/MariaDB (XAMPP & phpMyAdmin, `mysql2/promise`)**.
> Acuan spesifikasi: [edu a management.md](./edu%20a%20management.md) | [fitur westra.md](./fitur%20westra.md) | [ebimbel.md](./ebimbel.md) | [kekurangan westra dan ebimbel.md](./kekurangan%20westra%20dan%20ebimbel.md)

---

## Fase 0 — Persiapan & Desain Database MySQL (XAMPP / phpMyAdmin)
- [x] Setup struktur monorepo sesuai `tech.md` (tanpa folder `frontend/` & `backend/` — pakai `src/`, `api/`, `app.js`, `public/`, `concurrently` port `5173` & `5001`)
- [x] Jalankan **XAMPP (Apache & MySQL)** dan buat database baru `edua_management` via **phpMyAdmin** (collation `utf8mb4_unicode_ci`, storage engine **`InnoDB`** wajib agar mendukung ACID Transaction & Foreign Key)
- [x] Siapkan `api/migrations/01_init_schema.sql` & `api/migrations/02_seed_initial_data.sql` (**nama tabel & kolom 100% Bahasa Indonesia**) dan koneksi `.env` di root (`DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASS=`, `DB_NAME=edua_management`)
- [x] Rancang & migrasikan skema SQL (MySQL/MariaDB) ke XAMPP phpMyAdmin — **24 tabel InnoDB aktif**, semua nominal uang pakai **`DECIMAL(15,2)`**:
  - [x] Fondasi: `cabang`, `pengguna`, `peran`, `izin_peran`, `log_audit`, `pengaturan_aplikasi`
  - [x] CRM & Akademik: `sumber_prospek`, `prospek`, `tahun_ajaran`, `mata_pelajaran`, `program_belajar`, `paket_belajar`, `siswa`, `tutor`
  - [x] Jadwal & Substitute: `sesi_kelas`, `pengajuan_pengganti`
  - [x] Presensi: `area_presensi`
  - [x] Keuangan: `pendaftaran_paket`, `tagihan`, `pembayaran`
  - [x] Payroll & Akuntansi: `komponen_gaji`, `bagan_akun`, `jurnal_umum`, `detail_jurnal`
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
  - [x] Halaman Login (`src/Page/auth/LoginPage.tsx`), Logout, Proteksi Route (`AuthContext`) *(menyusul: Ganti Password)*
  - [ ] Middleware permission per modul (`view/create/update/delete/approve/export`)
  - [x] **Audit Trail** (`log_audit` — service `auditLogger.js` + halaman `AuditLogPage.tsx`, mencatat user, aksi, diff JSON, browser, OS, IP)
- [ ] Setup upload file statis via **Multer** ke `api/static/uploads/` & `api/static/receipts/` (sesuai `tech.md`, opsi migrasi S3/R2 saat production)
- [ ] Modul **Master Data** (CRUD penuh di UI + API):
  - [ ] Unit / Cabang (`cabang`) & Pengaturan Branding/Terminologi (`Words`)
  - [x] Tahun Ajaran, Mata Pelajaran, Program Belajar (+ honor default tutor), view CoA & Area Presensi GPS (`src/Page/master/AcademicMasterPage.tsx`)
  - [ ] Paket Belajar (kuota/recurring/intensif) & Manajemen Users/Roles (RBAC kustom)

---

## Fase 2 — CRM, Direktori Siswa/Guru, Penjadwalan & Presensi Hibrida
- [ ] **CRM & Akuisisi Siswa**:
  - [ ] `Lead Sources` CRUD
  - [ ] `Leads Pipeline` (stage: New → Contacted → Trial Scheduled → Trial Done → Won / Lost, KPI konversi, auto-convert ke siswa)
  - [ ] **Public Intake Form** tanpa login (URL unik, live preview HP, **sinkron penuh semua toggle field termasuk `Interested in`**, tombol share WhatsApp)
  - [ ] `To-do & Follow-up Hub` harian
- [ ] **Direktori Siswa & Tutor**:
  - [ ] CRUD Siswa, Grup Siswa, **Custom Fields dinamis**, Import/Export CSV/Excel
  - [ ] CRUD Tutor & Pegawai (status kepegawaian Tetap / Tidak Tetap, spesialisasi mapel, ketersediaan waktu)
- [ ] **Penjadwalan Interaktif**:
  - [ ] **Schedule Board** (`Day / Week / Month`, grouping `By location / By tutor / By time`)
  - [ ] Daftar Jadwal tabular + filter searchable dropdown (Select2-style)
  - [ ] **Recurring Schedules** otomatis sesuai paket siswa
  - [ ] **Hari Libur (`Holidays`)** & aturan auto-skip jadwal
- [ ] **Substitute Tutor Workflow (Fitur Pembeda #1)**:
  - [ ] Pengajuan izin tutor / penandaan sesi butuh pengganti
  - [ ] Rekomendasi tutor pengganti (kompeten mapel & tidak bentrok jadwal)
  - [ ] Status alur: `Pending` → `Accepted` → `Completed` (memperbarui `actual_tutor_id` di sesi)
  - [ ] Opsi **split honor** (`100% transfer` atau `custom %`)
- [ ] **Presensi Hibrida**:
  - [ ] **Front-Desk Kiosk Mode** (tablet touchscreen ber-PIN 4 digit / scan QR, **privasi layar publik**: hanya nama depan, jam, tutor)
  - [ ] **GPS Geofencing Staf/Tutor** (multi-area koordinat Lat/Long, peringatan duplikat koordinat, validasi radius Haversine, foto selfie)
  - [ ] Tombol massal **`Default: LOCK` / `TEMP: UNLOCK`** & modul **Presensi Khusus** (dinas luar / izin)
  - [ ] **Jurnal Mengajar Digital** (wajib diisi topik, penyerapan, & catatan kuis sebelum sesi `done`)

---

## Fase 3 — Keuangan, Payment Gateway & Dynamic Payroll
- [ ] **Paket, Enrollment & Tagihan**:
  - [ ] `Billing & Renewals` (saldo kuota sesi, expiry 14 hari, status lunas/cicil/belum bayar)
  - [ ] Kartu piutang & histori pembayaran per siswa
- [ ] **Pembayaran Digital & Manual**:
  - [ ] Integrasi **Payment Gateway** (Midtrans / Xendit): QRIS Dinamis & Virtual Account otomatis
  - [ ] **Webhook Idempotent** (auto-verified → auto-paid → auto-topup kuota sesi → auto-posting jurnal)
  - [ ] Fallback **Verifikasi Bukti Transfer Manual** (preview gambar dari Object Storage, tombol Setujui/Tolak + alasan)
- [ ] **Other Income & Inventaris**:
  - [ ] CRUD barang/modul/buku/seragam + alert `Running low`
  - [ ] Pencatatan penjualan non-paket + export CSV
- [ ] **Kas & Bank**:
  - [ ] Saldo Awal, Kas Masuk, Kas Keluar, Transfer Kas antar-rekening
  - [ ] **Validasi peringatan saldo kas negatif**
- [ ] **Dynamic Payroll Engine + Auto-Reallocation Substitute**:
  - [ ] Master komponen gaji (`fixed`, `attendance_count`, `teaching_session`, `program_commission`)
  - [ ] Kalkulasi otomatis dari **presensi terverifikasi** & **`actual_tutor_id`** (honor otomatis berpindah dari Tutor A → Tutor B saat substitute selesai!)
  - [ ] Generate **Slip Gaji PDF** & antrean kirim notifikasi slip gaji via WhatsApp

---

## Fase 4 — Akuntansi Double-Entry Anti-Bug & Dashboard Eksekutif
- [ ] **Chart of Accounts (CoA)** 3 level (`Header` / `Non-Header`, `normal_balance`)
- [ ] **Automated Double-Entry Journal Posting Engine**:
  - [ ] Mapping otomatis semua kejadian bisnis (Pembayaran, Realisasi Sesi, Other Income, Kas Masuk/Keluar, Gaji Karyawan Tetap vs Honor Tutor Tidak Tetap)
  - [ ] Enforced MySQL **InnoDB transaction** (`START TRANSACTION ... COMMIT / ROLLBACK`) + invariant check `SUM(debit) = SUM(credit)` di SQL & backend
  - [ ] Form `+ Jurnal Baru` manual untuk jurnal penyesuaian
- [ ] **Laporan Keuangan Resmi (Single Source of Truth)**:
  - [ ] **Jurnal Umum** (nomor referensi unik per modul)
  - [ ] **Buku Besar**
  - [ ] **Laba Rugi** (**wajib filter `Tanggal Awal` & `Tanggal Akhir`**)
  - [ ] **Neraca** (2 kolom Aktiva vs Pasiva, selalu balance!)
  - [ ] **Arus Kas/Bank** & **Perubahan Modal**
  - [ ] Export Excel / PDF rapi
- [ ] **Dashboard Eksekutif & Operasional**:
  - [ ] Grafik **Recharts** (tren pendapatan vs beban, funnel konversi leads, utilisasi tutor/ruang, aging piutang)
  - [ ] KPI real-time (siswa aktif, *at-risk* 21+ hari, kuota menipis, expiring 14d, Top 5 pemasukan)

---

## Fase 5 — Ekosistem, Portal, Integrasi & Final QA
- [ ] **WhatsApp Gateway Multi-Vendor** (Fonnte adapter + Template Notif per event: daftar, h-1 jadwal, tagihan, bayar lunas, slip gaji, ultah)
- [ ] **Two-Way Reviews** (Student ↔ Tutor) & **Mini LMS** ringan (materi, tugas/PR, rapor perkembangan)
- [ ] **Portal Mandiri** (Portal Siswa/Wali dengan kode akses 6 digit & Portal Tutor)
- [ ] **Google Calendar Two-Way Sync** & **Front Page Builder** publik
- [ ] **AI Assistant** (adapter Gemini/Claude/OpenAI untuk ringkasan rapor & tanya data operasional)
- [ ] **Guided Onboarding 6 Langkah** + **PWA Install Prompt**
- [ ] **QA & Anti-Bug Final Checklist**:
  - [ ] Unit test seluruh template posting jurnal & substitute payroll reallocation
  - [ ] Uji keamanan RBAC, rate limit, & audit diff log
  - [ ] Uji responsivitas desktop, tablet Kiosk, & mobile
  - [ ] Zero broken image, zero hardcoded `$`/`mm/dd/yyyy`, WCAG AA contrast pass
