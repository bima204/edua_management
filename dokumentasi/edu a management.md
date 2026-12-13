# Blueprint Sistem **EduA Management** (React + TypeScript + SQL)

> **Visi Produk**: Menyatukan kelincahan operasional, CRM, dan UX modern ala **Westra** dengan kedisiplinan akuntansi *double-entry*, payroll dinamis, GPS geofencing, dan audit trail ala **eBimbel** — **tanpa satu pun bug/celah** dari kedua platform referensi, dan dibalut identitas visual resmi **EduA Indonesia**.

---

## 1. Tech Stack Pilihan (Fokus React + TypeScript + SQL)

| Layer | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend SPA** | **React 18/19 + TypeScript + Vite** | Perpindahan halaman/tab instan, ringan, type-safe penuh, sangat cocok untuk aplikasi manajemen operasional. |
| **Routing & State** | **React Router + TanStack Query + Zustand** | Caching pintar, optimistic updates, minim loading state, state global UI (sidebar collapse, tema, filter). |
| **UI & Styling** | **Tailwind CSS + shadcn/ui + Lucide Icons** | Desain modern, konsisten, responsif mobile/tablet/kiosk, mudah dikustomisasi ke token warna logo EduA. |
| **Tabel & Grafik** | **TanStack Table + Recharts** | Searchable/sortable data grid modern + grafik tren pemasukan, funnel CRM, dan aging piutang (yang absen di eBimbel). |
| **Form & Validasi** | **React Hook Form + Zod** | Validasi ketat sisi klien & server (cegah duplikat tahun ajaran, koordinat GPS kosong, atau nominal minus). |
| **Backend API** | **Node.js + TypeScript (Express / Fastify / Hono)** | Satu bahasa (TypeScript end-to-end) agar tipe data DTO/Zod bisa dishare antara frontend & backend. |
| **Database SQL** | **PostgreSQL** *(rekomendasi utama; atau MySQL 8+)* | **Wajib SQL relasional + ACID Transaction** untuk menjamin integritas *double-entry accounting* (`DEBET = KREDIT`), foreign key ketat, & audit trail aman. |
| **ORM / Query** | **Prisma ORM** atau **Drizzle ORM** | Skema SQL terdokumentasi rapi, migrasi aman, query type-safe. |
| **Object Storage** | **Cloudflare R2 / Supabase Storage / S3** | Penyimpanan logo, bukti bayar, selfie GPS, & modul belajar — **menuntaskan 100% bug broken images eBimbel**. |
| **PWA** | **Vite PWA Plugin + Web Push** | Bisa dipasang di HP/tablet tutor, siswa, dan mode Front-Desk Kiosk. |

---

## 2. Identitas Visual & Design System (Dari `logo edu a.jpeg`)

### 2.1. Palet Warna Resmi (Pixel-Sampled dari Logo)

| Token CSS | HEX | Penggunaan |
| :--- | :--- | :--- |
| `--edua-navy` (Primary) | **`#203989`** | Brand header, tombol utama, menu aktif, link, heading penting, aksen grafik utama |
| `--edua-navy-dark` | **`#163184`** | Hover state tombol primer, border aktif, aksen dark mode |
| `--edua-navy-soft` | **`#EEF1FA`** | Latar badge info, highlight menu aktif, baris tabel terpilih |
| `--edua-red` (Accent) | **`#E41A2C`** | **Aksen merek strategis (maks. 5–10%)**: CTA konversi penting (`+ Daftar`, `Bayar`), badge `Overdue`/`At-Risk`/`Ditolak`, indikator notifikasi |
| `--edua-red-dark` | **`#E31225`** | Hover state aksen merah / aksi destruktif |
| `--edua-red-soft` | **`#FDF0F1`** | Latar alert peringatan kritis / badge tunggakan |
| `--edua-success` | **`#10B981`** | Status `Lunas`, `Hadir`, `Terverifikasi`, `Aktif` |
| `--edua-warning` | **`#F59E0B`** | Status `Pending`, `Segera Expire`, `Menunggu Pengganti` *(teks gelap `#78350F` agar kontras aman!)* |
| **Light Surface** | `#FFFFFF` / `#F8FAFC` | Kartu konten putih di atas latar slate sangat bersih |
| **Dark Surface** | `#0F172A` / `#1E293B` | Dark mode berbasis navy-slate (selaras warna logo, kontras WCAG AA) |

### 2.2. Tipografi & Ergonomi UI
- **Font UI & Heading**: `Plus Jakarta Sans` (karakter rounded-geometric modern, selaras dengan logo EduA).
- **Font Angka Keuangan**: `JetBrains Mono` / CSS `tabular-nums` pada nominal Rupiah, CoA, Jurnal, Neraca, dan Slip Gaji.
- **Lokalisasi Konsisten**: Default Bahasa Indonesia penuh (`dd/mm/yyyy`, format 24 jam, mata uang dinamis `Rp` tanpa hardcoded `$`), dengan toggle **`ID | EN`** opsional.
- **Sidebar Ergonomis (`Ctrl + B`)**:
  - Toggle cepat dengan pintasan keyboard **`Ctrl + B`** dan transisi halus.
  - Saat **collapsed**: tetap menampilkan **divider antar-grup visual + tooltip nama menu** saat hover, dan area kerja melebar lega (tidak *cramped*).
  - Tidak ada teks sidebar terpotong (`...`).
- **Global Command Palette (`Ctrl + K`)**: Lompat instan ke menu, profil siswa, tutor, jadwal, atau invoice.
- **Empty State & Fallback Image**: Semua komponen gambar punya fallback avatar/icon bersih agar tidak pernah muncul ikon *broken image*.

---

## 3. Arsitektur 7 Grup Menu Sidebar (Ringkas & Rapi)

| Grup | Submenu | Asal / Penyempurnaan |
| :--- | :--- | :--- |
| **1. Utama** | `Dashboard` *(Eksekutif & Operasional + Chart)*, `To-do & Follow-up` | Gabungan Westra + Pimpinan eBimbel + Recharts |
| **2. CRM & Pemasaran** | `Leads Pipeline`, `Lead Sources`, `Public Intake Form`, `Front Page Builder` | Westra + Fix toggle `Interested in` |
| **3. Akademik & Jadwal** | `Schedule Board` *(Day/Week/Month)*, `Recurring Schedules`, `Substitute Requests`, `Jurnal Mengajar`, `Master Akademik` *(TA, Program, Mapel)*, `Two-Way Reviews & Mini LMS` | Westra + eBimbel + **Fitur Baru Substitute & Mini LMS** |
| **4. Siswa & Guru** | `Direktori Siswa`, `Grup Siswa`, `Direktori Tutor`, `Custom Fields`, `Portal Access` | Westra + Searchable Select & Import/Export |
| **5. Presensi** | `Front-Desk Kiosk (PIN/QR)`, `Presensi GPS Staf & LOCK/UNLOCK`, `Area Presensi`, `Presensi Khusus & Hari Libur` | Westra Kiosk + eBimbel GPS Geofencing |
| **6. Keuangan & Akuntansi** | `Tagihan & Paket`, `Pembayaran (Gateway & Manual)`, `Other Income & Stok`, `Kas & Bank`, `Payroll & Slip Gaji`, `Jurnal Umum`, `Buku Besar`, `Laba Rugi`, `Neraca`, `Arus Kas`, `Perubahan Modal` | eBimbel Double-Entry (**Fixed!**) + Westra Billing/Inventory + **Midtrans/Xendit** |
| **7. Pengaturan & Sistem** | `Unit / Cabang`, `Branding & Terminologi (Words)`, `Users & RBAC`, `WA Gateway & Template`, `Integrasi (GCal, Payment, AI)`, `Audit Trail` | Gabungan terbaik + Immutable Diff Log |

---

## 4. Rancangan Skema Database SQL Inti (PostgreSQL)

Dirancang untuk **multi-cabang (`branches`)**, **akurasi akuntansi**, dan **Substitute Tutor Payroll Reallocation**:

### A. Fondasi, Auth & Organisasi
- `branches` — `id, code, name, address, phone, timezone, is_active`
- `users` — `id, branch_id, email, phone, password_hash, full_name, avatar_url, role_id, is_active`
- `roles` & `role_permissions` — RBAC granular per modul (`view`, `create`, `update`, `delete`, `approve`, `export`)
- `audit_logs` — `id, user_id, branch_id, module, action, entity_type, entity_id, old_values_json, new_values_json, ip_address, user_agent, os, created_at` *(immutable — append only!)*
- `custom_field_definitions` & `custom_field_values` — atribut dinamis siswa/tutor ala Westra
- `app_settings` — terminologi *white-label* (`Words`), branding warna, aturan grace period, & template WA

### B. CRM, Akademik & Penjadwalan
- `lead_sources` — `id, name, is_active`
- `leads` — `id, branch_id, source_id, owner_id, full_name, phone, email, stage, next_followup_at, trial_at, converted_student_id, notes`
- `academic_years` — `id, branch_id, label, start_date, end_date, is_active` *(UNIQUE `(branch_id, label)`)*
- `subjects` — `id, branch_id, code, name, is_active`
- `programs` — `id, branch_id, name, default_tutor_fee, is_active`
- `packages` — `id, program_id, name, session_count, validity_days, price, billing_type (quota|recurring|intensive), is_active`
- `students`, `student_groups`, `student_group_members`, `tutors`
- `recurring_schedules` — slot mingguan otomatis
- `sessions` — `id, branch_id, recurring_id, student_id, group_id, subject_id, primary_tutor_id, actual_tutor_id, substitute_request_id, room_or_location, start_at, end_at, status (scheduled|in_session|done|no_show|excused|cancelled)`
- `teaching_journals` — wajib diisi sebelum sesi `done` (topik, penyerapan, catatan kuis)
- `reviews` — evaluasi dua arah (`student_to_tutor` / `tutor_to_student`)

### C. Substitute Tutor & Presensi Hibrida
- `substitute_requests` — `id, session_id, original_tutor_id, substitute_tutor_id, fee_split_mode (full_transfer|custom_percent), substitute_share_pct, reason, status (pending|accepted|rejected|completed), approved_by, completed_at`
- `attendance_zones` — `id, branch_id, name, latitude, longitude, radius_meters` *(validasi warning jika Lat/Long kembar)*
- `staff_attendance_locks` — `id, employee_id, zone_id, default_lock, temp_override (lock|unlock), override_until`
- `staff_attendances` — `id, user_id, zone_id, type (check_in|check_out), latitude, longitude, distance_meters, selfie_url, is_valid_radius, notes, recorded_at`
- `student_attendances` — `id, session_id, student_id, status (attended|no_show|excused), method (kiosk_pin|qr_scan|manual), recorded_at`

### D. Keuangan, Payment Gateway & Inventory
- `enrollments` — `id, student_id, package_id, total_sessions, remaining_sessions, expires_at, status`
- `invoices` — `id, branch_id, invoice_no, student_id, enrollment_id, total_amount, paid_amount, due_date, status (unpaid|partial|paid|expired|void)`
- `payments` — `id, invoice_id, method (qris_dynamic|va|bank_manual|cash), gateway_ref, proof_url, amount, status (pending|verified|rejected), verified_by, paid_at` *(idempotent webhook key!)*
- `inventory_items` & `other_income_sales` — stok modul/buku/seragam & penjualan non-paket

### E. Payroll Dinamis & Akuntansi Double-Entry Anti-Bug
- `payroll_components` — `id, name, type (earning|deduction), calc_source (fixed|attendance_count|teaching_session|program_commission), default_amount`
- `payroll_periods` & `payroll_slips` — `id, employee_id, period_month, period_year, gross_amount, deduction_amount, net_amount, status (draft|approved|paid)`
- `payroll_slip_items` — rincian baris slip gaji *(termasuk baris otomatis `Transfer Mengajar Pengganti` `+Rp X` untuk Tutor B dan `-Rp X / 0` untuk Tutor A!)*
- `chart_of_accounts` — `id, branch_id, parent_id, code, name, account_type (asset|liability|equity|revenue|expense), is_header, normal_balance (debit|credit)`
- `journal_entries` — `id, branch_id, ref_no, entry_date, source_module, source_id, description, total_debit, total_credit, created_by`
  - **Constraint SQL Wajib**: `CHECK (total_debit = total_credit AND total_debit > 0)`
- `journal_lines` — `id, journal_entry_id, account_id, debit, credit, memo`

---

## 5. Aturan Otomatisasi Kunci (Core Engines)

### 5.1. Substitute Tutor Payroll Reallocation Engine
1. Tutor A mengajukan izin pada `session_id` → buat record `substitute_requests` (`pending`).
2. Sistem menampilkan daftar Tutor pengganti yang **kompeten di mapel & tidak bentrok jadwal**.
3. Setelah Tutor B menerima & sesi selesai dengan **presensi terverifikasi + jurnal mengajar terisi**:
   - Update `sessions.actual_tutor_id = tutor_b_id`.
   - Sinkronisasi jadwal ke Google Calendar Tutor A, Tutor B, & kirim notifikasi WA otomatis.
   - Mesin Payroll membaca `actual_tutor_id` (dan `substitute_share_pct` bila split) → **honor sesi otomatis masuk ke slip Tutor B**, bukan Tutor A.
   - Tercatat permanen di `audit_logs`.

### 5.2. Automated Double-Entry Journal Posting Engine
Semua posting berjalan dalam **1 transaksi SQL (`BEGIN ... COMMIT`)** dengan template terkunci + unit test otomatis:

| Kejadian Bisnis | Debet | Kredit |
| :--- | :--- | :--- |
| Pembayaran SPP / Paket (Lunas) | `Kas / Bank / Gateway` | `Pendapatan Diterima Dimuka` *(atau Piutang Siswa)* |
| Realisasi Sesi Selesai | `Pendapatan Diterima Dimuka` | `Pendapatan Jasa Bimbel` |
| Pembelian Buku / Other Income | `Kas / Bank` | `Pendapatan Lain-Lain` |
| **Pembayaran Gaji Karyawan Tetap** | **`Beban Gaji Karyawan Tetap`** | **`Kas / Bank`** |
| **Pembayaran Honor Tutor Tidak Tetap** | **`Beban Honor Tutor`** | **`Kas / Bank`** |

> Dengan aturan SQL `CHECK (total_debit = total_credit)` dan pemisahan akun otomatis berdasarkan `employment_status`, **bug jurnal terbalik & salah akun seperti eBimbel mustahil terjadi**.

### 5.3. Payment Gateway Callback (Idempotent)
- Webhook Midtrans / Xendit memverifikasi signature → cek `gateway_ref` (anti double-credit) → dalam **1 transaksi SQL**: update `payments` jadi `verified` → update `invoices` jadi `paid` → tambah `enrollments.remaining_sessions` → posting jurnal otomatis → kirim struk via WhatsApp.

---

## 6. Roadmap Pengembangan Bertahap

| Fase | Target Waktu | Output Utama |
| :--- | :--- | :--- |
| **Fase 1 — Foundation** | Minggu 1–3 | Setup React + TS + Vite + Tailwind (token warna logo `#203989` & `#E41A2C`), Backend TS + PostgreSQL + Prisma, Auth/RBAC, Sidebar **`Ctrl+B`** & **`Ctrl+K`**, Master Data, Object Storage, Audit Trail |
| **Fase 2 — CRM, Jadwal & Presensi** | Minggu 4–7 | Leads Pipeline + Public Intake Form, Schedule Board (`Day/Week/Month`), Recurring, **Kiosk PIN/QR**, **GPS Geofencing & `LOCK/UNLOCK`**, **Substitute Tutor workflow** |
| **Fase 3 — Keuangan & Payroll** | Minggu 8–11 | Paket & Kuota Sesi, Tagihan, **Payment Gateway (QRIS Dinamis & VA)**, Other Income & Stok, **Payroll Engine + Auto-Reallocation Substitute** |
| **Fase 4 — Akuntansi & Analitik** | Minggu 12–14 | CoA 3 level, **Automated Double-Entry Engine**, Buku Besar, Laba Rugi (range tanggal penuh), Neraca, Arus Kas, Aging Piutang & Grafik Recharts |
| **Fase 5 — Ekosistem & Polish** | Minggu 15–17 | WA Gateway multi-vendor, Google Calendar two-way sync, Two-Way Reviews, Portal Siswa/Wali & PWA, AI Assistant, Guided Onboarding |

---

## 7. Checklist Anti-Bug Sebelum Rilis
- [ ] Unit test semua template posting jurnal + DB constraint `total_debit = total_credit`.
- [ ] Validasi unik Tahun Ajaran & peringatan jika Area Presensi memiliki koordinat identik.
- [ ] Alert otomatis bila transaksi membuat saldo Kas Tunai menjadi negatif.
- [ ] 100% format tanggal `dd/mm/yyyy`, jam 24 jam, mata uang `Rp` dinamis (tanpa hardcoded `$`).
- [ ] Semua upload media masuk Object Storage + fallback avatar/placeholder bersih.
- [ ] Uji kontras WCAG AA pada Light Mode & Dark Mode (terutama teks di atas warna kuning/amber dan merah).
- [ ] Uji responsivitas mobile, tablet Kiosk, dan desktop.
