# Audit Kekurangan, Bug Nyata & Celah Sistem: **Westra** vs **eBimbel**

> Dokumen ini menggabungkan temuan dari **dokumen PDF kajian awal** dan **bukti langsung dari 112 screenshot** (`48` Westra + `64` eBimbel). Seluruh kelemahan ini menjadi **daftar hitam (anti-pattern)** yang wajib dihilangkan total pada platform **EduA Management**.

---

## 1. Kekurangan & Bug Nyata pada **Westra**

### A. Celah Fungsional Utama
| No | Celah | Dampak Operasional |
| :--- | :--- | :--- |
| 1 | **Tidak Ada Akuntansi Formal** | Hanya mencatat `Billing` & `Other income`. Tidak ada CoA, Jurnal Umum, Buku Besar, beban operasional (sewa/listrik/marketing), Arus Kas, Laba Rugi, maupun Neraca. |
| 2 | **Payroll Terlalu Dasar & Tanpa Substitute Tutor** | Hanya tarif flat/persen per sesi atau paket. Tidak ada komponen tunjangan/gaji pokok, slip gaji, pencairan, maupun **pengalihan honor otomatis saat pengajar utama digantikan tutor lain**. |
| 3 | **Tanpa GPS Geofencing** | Absensi hanya via Kiosk tablet / manual admin dengan *grace period*. Tidak ada validasi koordinat GPS & selfie untuk tutor *home-visit* atau multi-cabang. |
| 4 | **Tidak Ada Payment Gateway Otomatis** | Klaim PDF menyebut QRIS dinamis, namun screenshot (`17-39-39.png`) membuktikan masih **QRIS statis** (upload gambar PNG/JPG) & verifikasi bukti transfer manual oleh admin. |
| 5 | **Google Calendar Hanya One-Way Push** | Klaim PDF menyebut dua arah, namun screenshot (`17-38-04.png`) menunjukkan perubahan di Google Calendar **tidak kembali** ke Westra. |
| 6 | **Tanpa Mini LMS / Akademik Formal** | Tidak ada pengelolaan modul belajar, tugas/PR, nilai ujian, atau rapor akademik resmi. |
| 7 | **Tanpa Audit Trail Keuangan** | Tidak terlihat log perubahan diskon/refund/pembayaran beserta user & IP address. |

### B. Bug & Kelemahan UI/UX Westra (Bukti Screenshot)
1. **Sisa Penamaan Produk Awal (*Music Studio*)**: Route `/teachers` untuk *Tutors* (`0 teachers` counter di `17-35-42.png`), `/report-cards/teacher-reviews`, `/instruments` untuk *Subjects* (`17-37-40.png`), dan kolom tabel `Packages` masih bernama **`Instrument`** (`17-37-29.png`).
2. **Hardcoded Simbol `$` di Mata Uang IDR**: Deskripsi payroll tetap menulis `"Payroll has no $ column"` walau currency diset `IDR` (`17-38-29.png`).
3. **Hardcoded Format Tanggal & Jam US**: Placeholder tanggal `mm/dd/yyyy` di `To-do`, `Schedule`, `Other income`, dan `Profil Saya` bahasa Indonesia (`17-34-15.png`, `17-41-50.png`); input `Opening hours` tetap `AM/PM` walau mode `24-hour` aktif (`17-38-18.png`).
4. **Sidebar Terlalu Panjang & Kurang Ergonomis**: ~29 menu dalam 9 grup wajib di-scroll; saat collapsed (`17-40-33.png`), hanya deretan ikon tanpa **divider grup visual** dan ruang terasa rapat (*cramped*); belum mendukung shortcut **`Ctrl + B`**.
5. **Kontras Rendah di Dark Mode**: Tombol `"Start here →"` dan langkah 4–6 onboarding sangat redup (`17-33-38.png`).
6. **Typo Bahasa Inggris**: `"across every students"` di `Reports` (`17-36-38.png`).
7. **Inkonsistensi Intake Form**: Preview ponsel menampilkan dropdown **`Interested in`**, tetapi toggle pengaturannya tidak ada di panel kiri (`17-34-48.png`).
8. **Halaman Settings Terlalu Padat**: User harus zoom-out ke `67%` untuk melihat halaman `Leads` dan `Front page` secara penuh (`17-39-33.png`, `17-40-00.png`).

---

## 2. Kekurangan & Bug Nyata pada **eBimbel v2.3.5**

### A. Bug Logika Akuntansi & Data (Sangat Kritis!)
| No | Temuan Bug | Bukti Screenshot | Risiko Bisnis |
| :--- | :--- | :--- | :--- |
| 1 | **Jurnal Gaji Terbalik (Debet/Kredit Salah)** | `17-42-01.png`: `Kas Tunai BIMBEL` di **DEBET** dan `BIAYA GAJI KARYAWAN TETAP` di **KREDIT** pada transaksi pembayaran gaji. | Laporan keuangan salah total & tidak valid untuk audit/pajak. |
| 2 | **Salah Posting Akun Beban Gaji** | `17-42-01.png`: Pembayaran gaji `GURU TIDAK TETAP` masuk ke akun `BIAYA GAJI KARYAWAN TETAP`. | Distorsi biaya operasional & analisa profitabilitas. |
| 3 | **Angka Laporan Tidak Sinkron** | Neraca (`17-42-46.png`): **`Rp -15.623.000`** vs Jurnal Keuangan Pimpinan (`17-44-08.png`): **`Rp -15.632.000`**. | Kehilangan kepercayaan manajemen terhadap integritas data. |
| 4 | **Saldo Kas Tunai Negatif Besar** | `17-42-01.png`: Kas Tunai tercatat **`Rp -21.273.000`** tanpa blokir/peringatan sistem. | Mengindikasikan pencatatan tidak tervalidasi atau jurnal terbalik. |
| 5 | **Filter Laba Rugi Tidak Lengkap** | `17-42-19.png`: Hanya ada `Tanggal Akhir`, **tidak ada `Tanggal Awal`**. | Sulit menganalisis performa bulanan/kuartalan secara spesifik. |
| 6 | **Data Master Tanpa Validasi Duplikasi** | Tahun Ajaran `2024/2025` muncul **2 kali** (`17-39-02.png`); 3 Area Presensi punya Lat/Long identik (`17-36-28.png`). | Risiko salah relasi data & duplikasi laporan. |

### B. Bug Media, Keamanan & Kelemahan UI/UX eBimbel
1. **Broken Images Massal**: Logo lembaga di sidebar (`17-33-06.png`, `17-34-02.png`), **seluruh 5 thumbnail bukti bayar** (`17-40-26.png`), dan preview logo/kartu di pengaturan lembaga (`17-44-25.png`) gagal dimuat.
2. **Kontrol Akses Demo Tanpa Isolasi**: Terdapat 150 akun `ADMIN` termasuk email mencurigakan/spam di `Manajemen Pengguna` (`17-44-42.png`).
3. **Ketiadaan Fitur Modern**: Tidak ada CRM/Leads, tidak ada Payment Gateway otomatis (masih verifikasi manual), tidak ada **Substitute Tutor Payroll Reallocation**, tidak ada grafik/chart di Dashboard Pimpinan (hanya kartu angka & tabel), tidak ada searchable dropdown (Select2) pada filter guru yang panjang (`17-39-34.png`).
4. **Masalah Layout & Konsistensi Visual**:
   - Teks sidebar terpotong (`Area Presensi Pe...`, `Rekap Presensi di...`, `Bukti Transfer Wali M...`, `Setting Pembaya...`, `Rekap Jurnal Men...`).
   - Kontras buruk: teks putih di atas kartu kuning terang (`17-33-06.png`, `17-44-08.png`).
   - Warna tombol aksi tidak konsisten (`Edit` hijau di `Pos Bayar`, kuning di halaman lain).
   - Menu ganda/membingungkan: `Keuangan → Penggajian → Setting Gaji` vs `Keuangan → Gaji Setting`.
   - Footer melayang di tengah layar pada halaman pendek (`17-43-47.png`).
   - Bahasa campur & typo (`TIME`, `Perunit`, huruf kecil pada label).

---

## 3. Celah Bersama (Tidak Ada di Westra Maupun eBimbel)

1. **Pengalihan Otomatis Honor Pengajar Pengganti (*Substitute Tutor Payroll Reallocation*)**: Saat Tutor A izin dan digantikan Tutor B, tidak satu pun platform yang secara otomatis memperbarui jadwal, memvalidasi kehadiran Tutor B, **dan mengalihkan fee mengajar dari Tutor A ke Tutor B**.
2. **Payment Gateway Terintegrasi Real-Time**: Keduanya masih mengandalkan verifikasi manual bukti transfer dari admin.
3. **Unified Operations + Double-Entry Ledger**: Westra kuat di operasional modern tanpa akuntansi; eBimbel punya akuntansi namun UI klasik & penuh bug jurnal. Belum ada platform yang menyatukan keduanya secara bersih.
4. **Smart Visual Analytics**: Grafik tren cashflow, retensi/churn siswa, rasio konversi funnel, dan utilisasi ruang/tutor dalam satu dashboard eksekutif yang cepat & interaktif.
