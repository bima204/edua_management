# Inventarisasi Fitur Lengkap Platform **eBimbel v2.3.5** (`course.ebimbel.co.id`)

> Sumber data: Audit langsung terhadap **64 screenshot PNG** di folder `e bimbel/` (aplikasi **eBimbel v2.3.5 © 2025 indoweb.id**, tenant demo: *Sunny Kids Days*, Kediri).
> *Catatan: 3 screenshot (`19-44-00`, `21-25-04`, `21-50-59`) merupakan halaman cPanel/Jagoan Hosting `sinerginiaga.com` dan tidak termasuk modul aplikasi.*

---

## 1. Navigasi & Struktur Menu

Sidebar kiri berwarna biru dengan fitur pencarian **`Cari Menu`** di bagian atas.
Topbar menampilkan nama lembaga, alamat & nomor telepon, serta avatar profil pengguna.

1. **Dashboard** (`/manage`)
2. **Kesiswaan** *(submenu tidak terbuka pada screenshot)*
3. **Kepegawaian**
   - Jabatan Pegawai (`/manage/position`)
   - Pegawai (`/manage/employees`)
   - Presensi:
     - Area Presensi Pegawai (`/manage/presensi_area`)
     - Rekap Presensi di WEB (`/manage/rekap_presensi`)
     - Data Area Presensi (`/manage/presensi_data_area`)
     - Presensi Khusus (`/manage/presensi_khusus`)
     - Data Libur Presensi (`/manage/presensi_data_libur`)
4. **Akademik**
   - Tahun Ajaran (`/manage/period`)
   - Mata Pelajaran (`/manage/lesson`)
   - Program (`/manage/class_program`)
   - Jadwal Guru (`/manage/schedule`)
   - Jurnal Mengajar / Presensi Pelajaran Siswa (`/manage/presensi_pelajaran`)
   - Reschedule Jadwal (`/manage/reschedule`)
   - Manajemen Guru (`/manage/teacher_management`)
   - Rekap Kehadiran Guru (`/manage/teacher_management/recap_attendance`)
5. **Keuangan**
   - Pembayaran Siswa (`/manage/payout`)
   - Bukti Transfer Wali Murid (`/manage/prove`)
   - Setting Pembayaran: Akun Biaya (`/manage/account`), Pos Bayar (`/manage/pos`), Jenis Bayar (`/manage/payment`)
   - Kas & Bank: Saldo Awal (`/manage/saldo`), Kas Keluar (`/manage/kredit`), Kas Masuk (`/manage/debit`), Transfer Kas (`/manage/transfer`)
   - Penggajian: Setting Gaji (`/manage/penggajian`), Slip Gaji (`/manage/slip`), Kirim Notif Gaji (`/manage/slip/send_slip`)
   - Tagihan Siswa (`/manage/billing`)
   - Gaji Setting / Setting Item Gaji (`/manage/gaji_setting`)
6. **Akuntansi**
   - Jurnal Umum (`/manage/jurnal_umum`)
   - Buku Besar (`/manage/buku_besar`)
   - Arus Kas/Bank (`/manage/arus_kas`)
   - Laba Rugi (`/manage/laba_rugi`)
   - Perubahan Modal (`/manage/modal`)
   - Neraca (`/manage/neraca`)
7. **Laporan**
   - Lap. Akademik: Rekap Jurnal Mengajar (`/manage/presensi_pelajaran/report`)
   - Lap. Pembayaran: Per. Kelompok (`/manage/report`), Per Tanggal (`/manage/report/report_period`)
   - Lap. Keuangan: Lap. Jurnal (`/manage/report/report_jurnal`)
   - Lap. Debit Kredit: Lap. Kas Tunai (`/manage/report/report_date`), Lap. Kas Bank (`/manage/report/report_bank`)
8. **Pimpinan**
   - Analisis & Performa (`/manage/summary`)
9. **Pengaturan**
   - Lembaga (`/manage/setting` — tab: `Info Lembaga`, `Kepengurusan`, `WA Center`, `Media Sosial`, `Informasi Layanan`, `Konfigurasi`)
   - Template Notif WA (`/manage/template`)
   - Informasi (`/manage/information`)
   - Manajemen Pengguna (`/manage/users`)
   - Logs Transaksi (`/manage/logs/trx_keuangan`)
10. **Logout**

---

## 2. Rincian Fitur per Modul

### 2.1. Dashboard & Pimpinan
- **Dashboard (`/manage`)**:
  - 4 kartu ringkasan (Hari ini / Bulan ini / Tahun ini): Penerimaan KAS, Pengeluaran KAS, Pembayaran Siswa, Jadwal Guru.
  - Tabel **Realisasi Akun Pembayaran** (filter Tahun Ajaran, Bulan Awal–Akhir, `Export Xls`): `UNIT`, `AKUN PEMBAYARAN`, `TAGIHAN`, `TERBAYAR`, `BELUM TERBAYAR`, `PENCAPAIAN (%)`.
- **Pimpinan — Analisis & Performa (`/manage/summary`)**:
  - 8 kartu KPI: Penerimaan KAS, Pengeluaran KAS, Pembayaran Siswa, Tagihan Siswa, Jumlah Siswa (Aktif / Alumni), Jumlah Guru (Tetap / Tidak Tetap), Tabungan Siswa, dan **Masa Aktif Paket SaaS**.
  - Widget bawah: **Aging Tagihan Siswa per Unit** (`Terlambat 3 Bulan` vs `>3 Bulan`), `Jurnal Keuangan`, `5 Top Pemasukan per Akun`, `Laporan KAS Setiap Unit`.

### 2.2. Kepegawaian & Presensi GPS Geofencing
- **Jabatan Pegawai**: CRUD kode jabatan, nama jabatan, unit.
- **Pegawai**: CRUD + `Import Data Pegawai`, `Import Workshop/Pelatihan`, `Export Excel`, filter Unit & Jabatan. Kolom: NIP, Nama, Unit, Jabatan, Status Kepegawaian, No. HP, Status Aktif, Lock/Detail/Edit.
- **Area Presensi Pegawai (GPS Fencing)**:
  - Tombol massal **`Lock`** (merah) & **`Unlock`** (hijau).
  - Kolom status: `Default : LOCK`, `TEMP : UNLOCK / LOCK`, dan **`JARAK RADIUS`** per pegawai (contoh: 100 meter / 500 meter).
- **Data Area Presensi**: Master titik lokasi (`NAMA AREA`, `LONGI`, `LATI`, `KETERANGAN`) + Export Excel.
- **Rekap Presensi di WEB**: Filter tanggal & unit, `+Presensi WEB`, export bulanan/per unit/kedatangan & kepulangan. Menampilkan titik absen, foto selfie, catatan absen.
- **Presensi Khusus**: Catatan izin terlambat / dinas luar per tanggal & pegawai.
- **Data Libur Presensi**: Hari libur operasional rutin (Sabtu, Minggu, dll.).

### 2.3. Akademik
- **Tahun Ajaran**: CRUD + toggle aktif/nonaktif.
- **Mata Pelajaran**: CRUD kode & nama mapel per unit.
- **Program**: CRUD nama program + nominal **`KOMISI GURU`** per program (contoh: Rp 20.000–Rp 200.000) + toggle aktif.
- **Jadwal Guru**: Filter Unit, Guru (`Semua Guru`), Kelompok.
- **Jurnal Mengajar / Presensi Pelajaran Siswa**: Catatan materi harian & kehadiran siswa per sesi.
- **Reschedule Jadwal**: Form pengajuan & filter perubahan jadwal per tanggal & unit.
- **Manajemen Guru** & **Rekap Kehadiran Guru** (export Excel).

### 2.4. Keuangan Operasional & Penggajian (Payroll)
- **Pembayaran Siswa**: Pencarian berdasarkan `NIS Siswa` & Tahun Ajaran.
- **Bukti Transfer Wali Murid**: Verifikasi manual (`DITOLAK`, `DIVERIFIKASI`) dengan thumbnail bukti bayar & filter unit/kelompok/status.
- **Setting Pembayaran**:
  - **Akun Biaya / Chart of Accounts (CoA)**: Hierarki 3 level (`Akun Utama` → `Sub Akun 1` → `Sub Akun 2`), flag `Header` / `Non-Header`, kategori (`Keuangan`, `Pembayaran`), per unit.
  - **Pos Bayar**: Menghubungkan pos tagihan ke `KODE AKUN` & `AKUN PIUTANG`.
  - **Jenis Bayar**: Skema `Bulanan` / `Program`, biaya, diskon, biaya bersih, jumlah siswa.
- **Kas & Bank**: `Saldo Awal`, `Kas Keluar` (`+Tambah`), `Kas Masuk` (`+Tambah`), `Transfer Kas` antar-rekening.
- **Tagihan Siswa**: Filter Tahun Ajaran, Unit, rentang tanggal.
- **Penggajian (Payroll) Dinamis**:
  - **Setting Item Gaji**: Komponen dinamis (`Gaji Pokok`, `T. Fungsional`, `T. Struktural`, `T. Kesra`, `T. Khusus`, `T. Prestasi`, `T. Transportasi`, `Fee Mengajar`, `THR`, `UANG MAKAN`).
  - Kolom **`DATA REFERENSI`**: `TIDAK ADA`, **`PRESENSI`**, atau **`MENGAJAR`** untuk kalkulasi otomatis berdasarkan kehadiran.
  - **Setting Gaji** per pegawai, **Slip Gaji**, dan **Kirim Notif Gaji** via WhatsApp.

### 2.5. Akuntansi Double-Entry
- **Jurnal Umum**: Nomor referensi otomatis per modul (`GKBIMBEL`, `SPBIMBEL`, `JMBIMBEL`), tombol `+Jurnal Baru`, kolom `DEBET` & `KREDIT`.
- **Buku Besar**: Filter per unit.
- **Arus Kas/Bank**: Filter per unit.
- **Laba Rugi**: Filter unit & tanggal akhir.
- **Perubahan Modal**: Filter per unit.
- **Neraca**: Layout 2 kolom (`AKTIVA` vs `HUTANG & MODAL`), `Total Aktiva`, `Total Hutang`, `Total Modal`, `Total Laba/Rugi`, tombol **`Cetak Excel`**.

### 2.6. Laporan, Pengaturan, & Audit Trail
- **Laporan**: Rekap Jurnal Mengajar, Pembayaran per Kelompok, Pembayaran per Tanggal, Laporan Jurnal (Sub Total / Saldo Awal / Saldo Akhir), Kas Tunai, Kas Bank.
- **Lembaga**: Profil institusi, upload logo & desain kartu siswa depan/belakang, tab `WA Center`.
- **Template Notif WA**: 6 template aktif (`PENGUMUMAN` / Akses Mobile Wali, `PEMBAYARAN`, `TAGIHAN`, `SLIP GAJI`, `SETOR TABUNGAN`, `TARIK TABUNGAN`).
- **Informasi**: Pengumuman terbit (`JUDUL`, `TANGGAL`, `STATUS`).
- **Manajemen Pengguna & Role**: CRUD akun user per unit & hak akses.
- **Logs Transaksi (Audit Trail)**: Mencatat `TANGGAL`, `MODUL`, `AKSI`, `INFO`, `USER`, **`BROWSER`, `OS`, dan `IP ADDRESS`**.

---

## 3. Indikasi Tech Stack eBimbel
- Server-side multi-page web klasik (pola route khas **PHP CodeIgniter / Laravel**).
- UI **Bootstrap + dashboard klasik (gaya AdminLTE/Stisla)** + **jQuery DataTables** + native HTML `<select>` / `<input type="date">`.
- Integrasi: **WA Center**, **Aplikasi Mobile Wali**, **GPS Attendance**, **Export Excel**.
