# STB-TOEFL — Dokumentasi Teknis Lengkap

Dokumen ini menjadi sumber teknis tunggal untuk memahami, menjalankan, memigrasikan, atau melanjutkan pengembangan proyek **STB-TOEFL** menggunakan AI atau pengembang lain.

---

## 1. Ringkasan Produk

STB-TOEFL adalah aplikasi **Computer-Based Test (CBT)** untuk simulasi/ujian TOEFL ITP. Sistem terdiri atas dua portal:

- **Peserta/mahasiswa**: login, pemeriksaan audio, instruksi, pengerjaan Listening–Structure–Reading, sinkronisasi jawaban, dan laporan skor.
- **Pengawas/proctor**: login, dashboard, peserta, sesi/token, bank soal, audio, rekap skor, pengaturan sistem, reset sesi, backup database, dan konfigurasi SEB.

Karakteristik utama:

- Monorepo berisi frontend React dan backend Express dalam satu root repository.
- Database MySQL/MariaDB dengan MySQL2 connection pool.
- Pemuatan soal dan jawaban lokal memakai Dexie/IndexedDB dengan antrean sinkronisasi.
- Integrasi Safe Exam Browser berbasis header dan pengaturan sistem.
- Mendukung development lokal/LAN dan deployment production cPanel/Node.js.
- Bahasa utama antarmuka: Indonesia, tetapi struktur kode menggunakan istilah data Indonesia.

---

## 2. Teknologi yang Digunakan

### 2.1 Frontend

| Teknologi | Versi pada package | Fungsi |
|---|---:|---|
| React | 19.0.0 | Library UI |
| React DOM | 19.0.0 | Mount/render React |
| React Router DOM | 7.2.0 | Routing SPA |
| TypeScript | 5.7.3 | Penulisan frontend type-safe |
| Vite | 6.2.0 | Development server dan build tool |
| @vitejs/plugin-react | 4.3.4 | React Fast Refresh/plugin Vite |
| Tailwind CSS | 4.0.9 | Utility CSS framework |
| @tailwindcss/vite | 4.0.9 | Integrasi Tailwind v4 dengan Vite |
| Axios | 1.8.1 | HTTP client/API |
| Dexie | 4.0.11 | IndexedDB wrapper/offline storage |
| Lucide React | 0.475.0 | Icon set |
| Framer Motion | 12.4.10 | Animasi UI |
| Recharts | 3.10.1 | Grafik dashboard |
| jsPDF | 4.2.1 | Pembuatan PDF |
| XLSX / SheetJS | 0.18.5 | Import/export Excel |

Konfigurasi TypeScript:

- `target`: ES2022.
- `module`: ESNext.
- `moduleResolution`: bundler.
- `jsx`: react-jsx.
- strict mode aktif.
- tidak memakai emit (`noEmit: true`) karena build dilakukan Vite setelah pemeriksaan `tsc`.
- alias import `@/*` menunjuk ke `src/*`.
- TypeScript hanya mencakup folder `src`.

### 2.2 Backend

| Teknologi | Versi pada package | Fungsi |
|---|---:|---|
| Node.js | ESM | Runtime server |
| Express | 4.21.2 | HTTP/API server |
| mysql2/promise | 3.12.0 | Koneksi dan connection pool MySQL |
| JSON Web Token | 9.0.2 | Autentikasi proctor dan mahasiswa |
| bcryptjs | 3.0.2 | Hash/verifikasi password |
| Multer | 1.5 lts | Upload file/audio |
| dotenv | 16.4.7 | Environment variable |
| cors | 2.8.5 | CORS middleware |
| Nodemailer | 6.10.0 | Pengiriman token ujian melalui email |
| UUID | 11.1.0 | Pembuatan identifier |
| gTTS | 0.2.1 | Generate audio text-to-speech |
| Nodemon | 3.1.9 | Restart API saat development |

Backend memakai ES Module. Setiap file JavaScript backend menggunakan import/export, bukan CommonJS.

### 2.3 Database dan Infrastruktur

- MySQL/MariaDB melalui XAMPP atau server self-hosted.
- Database default: `db_stbtoefl`.
- Character set: `utf8mb4`.
- Collation: `utf8mb4_unicode_ci`.
- Engine tabel: InnoDB.
- Root frontend: Vite port `5173`.
- API development: Express port `5001`.
- Proxy Vite: `/api` dan `/static` diteruskan ke `http://localhost:5001`.
- Deployment production: hasil build `dist/` dilayani Express jika `NODE_ENV=production`.
- Deployment alternatif: `app.js` merupakan entry point cPanel yang mengimpor `api/index.js`.

### 2.4 Integrasi browser ujian

- Safe Exam Browser (SEB).
- Konfigurasi SEB utama: `config_ujian_lab.seb`.
- Header yang dikenali: `X-SafeExamBrowser-ConfigKeyHash` dan `X-SafeExamBrowser-RequestHash`.
- Status SEB dapat dikendalikan dari `api/config/system_settings.json` maupun environment `SEB_STRICT=true`.
- Jika wajib aktif dan header tidak tersedia, backend mengembalikan HTTP 403 dengan kode `SEB_HEADER_MISSING`.

---

## 3. Arsitektur Sistem

```text
Browser Peserta / Pengawas
          |
          | HTTP JSON + Bearer JWT
          v
Vite Development Proxy atau Express Static / SPA
          |
          v
Express API (api/index.js)
          |
          +--> Middleware autentikasi pengawas
          +--> Middleware autentikasi mahasiswa
          +--> Middleware SEB
          +--> Controller bisnis
          +--> Active Session Manager
          |
          v
MySQL2 Connection Pool (api/database.js)
          |
          v
Database db_stbtoefl
```

### 3.1 Frontend

- `src/main.tsx` adalah bootstrap React.
- `src/App.tsx` adalah root router dan provider aplikasi.
- Provider tema dan bahasa membungkus seluruh aplikasi.
- Route peserta diawali `/student/*`.
- Route pengawas diawali `/proctor/*`.
- Route keamanan: `/seb-forbidden`.
- Semua route tak dikenal dialihkan ke `/student/login`.
- API client berpusat pada `src/services/api.ts`.
- Axios memilih token dari `localStorage` sesuai path aktif.
- Header SEB ditambahkan dari key `seb_hash` bila tersedia.
- Respons 403 dengan `SEB_HEADER_MISSING` mengarahkan browser ke halaman larangan SEB.

### 3.2 Backend

- `api/index.js` adalah entry point, route registry, middleware chain, static file handler, dan SPA fallback.
- `api/controllers/` memuat logika bisnis.
- `api/middleware/` memuat autentikasi dan proteksi SEB.
- `api/services/activeSessionManager.js` melacak sesi aktif dan aturan multi-login.
- `api/config/system_settings.json` adalah penyimpanan pengaturan runtime.
- `api/database.js` memuat pool MySQL dan fungsi migrasi.
- `/static` melayani seluruh audio dan sertifikat di folder `api/static`.

### 3.3 Aliran pengerjaan ujian

1. Peserta login melalui `POST /api/auth/login-student`.
2. Token mahasiswa, user, dan identitas dikirim sebagai JWT.
3. Peserta melewati pengecekan audio dan instruksi.
4. Frontend mengambil soal melalui `GET /api/exam/prefetch`.
5. Jawaban disimpan ke IndexedDB dan juga dicatat sebagai antrean sinkronisasi.
6. Jawaban dikirim berkala ke `POST /api/exam/sync-answers`.
7. Server memakai Last-Write-Wins berdasarkan `stempel_waktu_klien`.
8. Pengiriman final memakai `POST /api/exam/submit`.
9. Server menghitung skor mentah, konversi ETS, skor total, dan level CEFR.

### 3.4 Sinkronisasi offline

Database IndexedDB bernama `ToeflCbtDatabase` berisi tiga table:

- `questions`: data soal.
- `passages`: wacana Reading.
- `userAnswers`: jawaban lokal, flag ragu-ragu, timestamp klien, dan status sinkronisasi.

Jawaban baru memiliki `synced = 0`. Setelah sinkronisasi sukses berubah menjadi `synced = 1`. Sinkronisasi otomatis berjalan setiap 10 detik secara default.

---

## 4. Database

### 4.1 Tabel

#### `pengguna`

Menyimpan mahasiswa dan pengawas.

- `id`
- `nomor_induk`, unik
- `nama_lengkap`
- `email`, unik
- `kata_sandi`
- `peran`: `mahasiswa` atau `pengawas`
- `sesi_id`: referensi sesi mahasiswa, nullable
- `dibuat_pada`

#### `sesi_ujian`

Menyimpan sesi ujian dan gerbang token.

- `id`
- `nama_sesi`
- `token`, unik
- `status_aktif`
- `waktu_mulai`
- `waktu_selesai`
- `dibuat_pada`

#### `wacana_reading`

Menyimpan teks untuk section Reading.

- `id`
- `judul`
- `isi_wacana`

#### `bank_soal`

Menyimpan seluruh soal.

- `id`
- `nomor_section`: 1 Listening, 2 Structure, 3 Reading
- `nama_bagian`: Part A/B/C
- `wacana_id`: foreign key ke `wacana_reading`, nullable
- `berkas_audio`: nama/path audio Listening
- `pertanyaan`
- `pilihan_a`–`pilihan_d`
- `jawaban_benar`: A/B/C/D

#### `jawaban_mahasiswa`

Log jawaban dengan mekanisme sinkronisasi Last-Write-Wins.

- `id`
- `pengguna_id`
- `sesi_id`
- `soal_id`
- `jawaban_dipilih`
- `stempel_waktu_klien`
- `diperbarui_pada`
- unik gabungan: (`pengguna_id`, `sesi_id`, `soal_id`)

#### `hasil_ujian`

Rekap skor peserta.

- `id`
- `pengguna_id`
- `sesi_id`
- `benar_listening`
- `benar_structure`
- `benar_reading`
- `skala_listening`
- `skala_structure`
- `skala_reading`
- `total_skor_toefl`
- `level_cefr`
- `selesai_pada`
- unik gabungan: (`pengguna_id`, `sesi_id`)

#### `konversi_skor`

Matriks konversi skor mentah TOEFL ITP ETS untuk rentang 0–50.

- `skor_mentah`
- `skala_listening`
- `skala_structure`
- `skala_reading`

### 4.2 Rumus skor

```text
Skor Listening Scale = konversi_skor[benar_listening].skala_listening
Skor Structure Scale = konversi_skor[benar_structure].skala_structure
Skor Reading Scale = konversi_skor[benar_reading].skala_reading
Skor Total TOEFL = round((ListeningScale + StructureScale + ReadingScale) * 10 / 3)
Rentang = 310–677
```

Pemetaan CEFR tersedia pada controller skor dan hasil akhir. Periksa `api/controllers/scoringController.js` sebagai sumber implementasi yang berlaku bila terdapat perubahan.

### 4.3 Migrasi

Urutan migrasi di `api/migrations/` dijalankan berdasarkan nama file yang diurutkan:

1. `01_init_users_and_sessions.sql` — database, pengguna, sesi.
2. `02_create_passages_and_questions.sql` — wacana dan bank soal.
3. `03_create_answers_and_results.sql` — jawaban dan hasil.
4. `04_seed_ets_score_conversion.sql` — tabel dan matriks konversi skor.
5. `05_seed_sample_questions.sql` — contoh soal awal.
6. `06_seed_dummy_participants.sql` — peserta dummy.
7. `07_add_session_to_users.sql` — penambahan `sesi_id` ke pengguna.

Dump database lengkap juga tersedia di `db_stbtoefl.sql`.

---

## 5. API dan Route

Semua route backend terdaftar langsung di `api/index.js`.

### Autentikasi

- `POST /api/auth/login-student`
- `POST /api/auth/login-proctor`

### Dashboard dan sesi

- `GET /api/dashboard/stats`
- `GET /api/sessions`
- `POST /api/sessions`
- `PATCH /api/sessions/:id/status`
- `DELETE /api/sessions/:id`
- `POST /api/sessions/:id/broadcast-email`

### Peserta

- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `POST /api/users/import`
- `DELETE /api/users/:id`

### Soal dan media

- `GET /api/questions`
- `POST /api/questions`
- `PUT /api/questions/:id`
- `DELETE /api/questions/:id`
- `POST /api/questions/batch-delete`
- `DELETE /api/questions/batch`
- `GET /api/questions/passages`
- `POST /api/questions/passages`
- `PUT /api/questions/passages/:id`
- `DELETE /api/questions/passages/:id`
- `POST /api/questions/upload-audio`
- `GET /api/questions/audio`
- `DELETE /api/questions/audio`
- `DELETE /api/questions/audio/:filename`
- `POST /api/questions/tts`
- `PUT /api/questions/master-audio`
- `POST /api/questions/import`

### Eksekusi ujian

- `GET /api/exam/prefetch`
- `POST /api/exam/sync-answers`
- `POST /api/exam/submit`

### Skor

- `GET /api/scores/student`
- `GET /api/scores/recap`
- `DELETE /api/scores/:id`

### Sistem

- `GET /api/system/settings`
- `POST /api/system/settings`
- `GET /api/system/public-config`
- `GET /api/system/ping`
- `POST /api/system/reset-session`
- `GET /api/system/active-sessions`
- `GET /api/system/download-seb-config`
- `GET /api/system/backup-db`
- `GET /api/health`

### Static dan root

- `/static/*` melayani audio dan sertifikat.
- Semua route non-API/non-static diteruskan ke React SPA di production atau redirect ke Vite port 5173 di development.

### Middleware

- Route mahasiswa dilindungi `verifyStudentToken` dan beberapa route eksekusi juga dilindungi `verifySebHeader`.
- Route pengawas dilindungi `verifyProctorToken`.
- JWT menggunakan `JWT_SECRET` atau fallback development bawaan jika environment belum disetel.
- Validasi multi-login dapat aktif melalui pengaturan `blockMultiLogin`.

---

## 6. Route Frontend

| Route | Komponen | Portal |
|---|---|---|
| `/` | Redirect ke `/student/login` | Umum |
| `/student/login` | `LoginStudent` | Peserta |
| `/student/audio-check` | `AudioCheck` | Peserta |
| `/student/instructions` | `ExamInstructions` | Peserta |
| `/student/exam` | `ExamCBT` | Peserta |
| `/student/result` | `ResultReport` | Peserta |
| `/proctor/login` | `LoginProctor` | Pengawas |
| `/proctor/dashboard` | `DashboardProctor` | Pengawas |
| `/proctor/peserta` | `ParticipantManager` | Pengawas |
| `/proctor/tokens` | `TokenManager` | Pengawas |
| `/proctor/token` | Redirect ke `/proctor/tokens` | Pengawas |
| `/proctor/bank` | `QuestionBank` | Pengawas |
| `/proctor/audio` | `AudioManager` | Pengawas |
| `/proctor/recap` | `ScoreRecap` | Pengawas |
| `/proctor/settings` | `SettingsProctor` | Pengawas |
| `/seb-forbidden` | `SebForbidden` | Keamanan |
| `*` | Redirect ke `/student/login` | Fallback |

---

## 7. Environment Variables

Templat tersedia di `.env.example`. Salin menjadi `.env` di root project.

```env
PORT=5001
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_PASSWORD=
DB_NAME=db_stbtoefl
DB_PORT=3306

JWT_SECRET=your_jwt_secret_key_change_me_in_production
SEB_HASH_SECRET=seb_config_key_hash_secret_toefl_cbt
SEB_STRICT=false

VITE_API_URL=
```

Catatan implementasi:

- Backend membaca `.env` dari root dan folder `api` secara berurutan.
- `database.js` mendukung `DB_PASSWORD` dan `DB_PASS`; prioritas pertama `DB_PASSWORD`.
- `VITE_API_URL` dideklarasikan pada templat, tetapi API client saat ini memakai `baseURL: '/api'`.
- `SEB_HASH_SECRET` tersedia pada templat, sedangkan implementasi `sebSecurity.js` saat ini utamanya mengandalkan status SEB dan keberadaan header/user-agent.
- Jangan commit `.env` ke Git.

---

## 8. Perintah Pengembangan

### Root

```bash
npm install
npm run dev
npm run build
npm start
npm run preview
```

Penjelasan:

- `npm run dev`: menjalankan API dan Vite secara paralel dengan `concurrently`.
- `npm run dev:client`: menjalankan Vite.
- `npm run dev:server`: masuk ke folder `api` lalu menjalankan nodemon.
- `npm run build`: menjalankan `tsc` lalu `vite build` ke folder `dist/`.
- `npm start`: menjalankan `app.js`, yang mengimpor `api/index.js`.
- `npm run preview`: preview build Vite.

### Backend

```bash
cd api
npm install
npm run dev
npm start
npm run migrate
```

- `npm run migrate`: menjalankan `run-migrations.js`.
- `npm start`: menjalankan `api/index.js` langsung.
- `node seed_students.js`: menjalankan migrasi lalu menampilkan peserta pertama.
- `node test-system.js`: menjalankan verifikasi koneksi database, skala skor, dan jumlah soal.

### URL development

- Frontend: `http://localhost:5173`
- API: `http://localhost:5001`
- Health check: `http://localhost:5001/api/health`
- via Vite proxy: `http://localhost:5173/api/health`

---

## 9. Struktur Direktori Lengkap

```text
STBTOEFL/
├── .env.example                   # Template environment variables
├── .gitignore                     # Pengecualian Git
├── README.md                      # Panduan singkat pengguna dan setup
├── app.js                         # Entry point deployment cPanel, mengimpor api/index.js
├── db_stbtoefl.sql                # SQL dump database lengkap
├── config_ujian_lab.seb           # Konfigurasi Safe Exam Browser
├── dist.zip                       # Arsip hasil build lama
├── deploy_cpanel.zip              # Arsip deploy cPanel lama
├── package.json                   # Dependency dan script root
├── package-lock.json              # Lock dependency root
├── replace_styles.cjs             # Utilitas/script penggantian style
├── tsconfig.json                  # Konfigurasi TypeScript
├── vite.config.ts                 # Konfigurasi Vite, alias, proxy, LAN
│
├── api/
│   ├── package.json               # Dependency backend
│   ├── package-lock.json          # Lock dependency backend
│   ├── index.js                   # Entry point Express dan seluruh route API
│   ├── database.js                # Pool MySQL dan fungsi runMigrations()
│   ├── run-migrations.js          # Runner migrasi database
│   ├── seed_students.js           # Menjalankan migrasi dan menampilkan peserta
│   ├── test-system.js             # Automated smoke test database/skor/soal
│   ├── nodemon.json               # Konfigurasi watch dan ignore Nodemon
│   │
│   ├── config/
│   │   └── system_settings.json   # Pengaturan runtime ujian dan tampilan
│   │
│   ├── controllers/
│   │   ├── authController.js      # Login mahasiswa/pengawas
│   │   ├── examController.js      # Prefetch, sinkronisasi jawaban, submit ujian
│   │   ├── questionController.js  # CRUD soal, wacana, impor, TTS, dan audio
│   │   ├── scoringController.js   # Konversi skor dan rekap nilai
│   │   ├── sessionController.js   # CRUD sesi, token, email, dashboard
│   │   ├── systemController.js    # Pengaturan, reset, SEB, backup database
│   │   └── .gitkeep
│   │
│   ├── middleware/
│   │   ├── authProctor.js         # Verifikasi JWT pengawas
│   │   ├── authStudent.js         # Verifikasi JWT peserta + aturan multi-login
│   │   ├── sebSecurity.js         # Verifikasi akses Safe Exam Browser
│   │   └── .gitkeep
│   │
│   ├── migrations/
│   │   ├── 01_init_users_and_sessions.sql
│   │   ├── 02_create_passages_and_questions.sql
│   │   ├── 03_create_answers_and_results.sql
│   │   ├── 04_seed_ets_score_conversion.sql
│   │   ├── 05_seed_sample_questions.sql
│   │   ├── 06_seed_dummy_participants.sql
│   │   ├── 07_add_session_to_users.sql
│   │   └── .gitkeep
│   │
│   ├── services/
│   │   └── activeSessionManager.js # Tracking sesi mahasiswa aktif
│   │
│   └── static/
│       ├── audio/
│       │   ├── audio-test-tone.wav
│       │   ├── audio-sample.mp3
│       │   ├── question 1.wav ... question 50.wav
│       │   └── .gitkeep
│       └── certificates/
│           └── .gitkeep
│
├── src/
│   ├── App.tsx                    # Root router dan language/theme provider
│   ├── main.tsx                   # ReactDOM bootstrap
│   ├── index.css                  # Global style/Tailwind
│   ├── vite-env.d.ts              # Tipe environment Vite
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Badge.tsx
│   │   │   ├── CustomDropdown.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── SidebarProctor.tsx
│   │   │   └── .gitkeep
│   │   │
│   │   ├── exam/
│   │   │   ├── QuestionPalette.tsx
│   │   │   ├── SectionTimer.tsx
│   │   │   ├── SplitReadingView.tsx
│   │   │   ├── StrictAudioPlayer.tsx
│   │   │   └── .gitkeep
│   │   │
│   │   ├── proctor/
│   │   │   └── ProctorHeader.tsx
│   │   │
│   │   └── student/
│   │       └── StudentHeader.tsx
│   │
│   ├── Page/
│   │   ├── error/
│   │   │   ├── SebForbidden.tsx
│   │   │   └── .gitkeep
│   │   │
│   │   ├── proctor/
│   │   │   ├── AudioManager.tsx
│   │   │   ├── DashboardProctor.tsx
│   │   │   ├── LoginProctor.tsx
│   │   │   ├── ParticipantManager.tsx
│   │   │   ├── QuestionBank.tsx
│   │   │   ├── ScoreRecap.tsx
│   │   │   ├── SettingsProctor.tsx
│   │   │   ├── TokenManager.tsx
│   │   │   └── .gitkeep
│   │   │
│   │   └── student/
│   │       ├── AudioCheck.tsx
│   │       ├── ExamCBT.tsx
│   │       ├── ExamInstructions.tsx
│   │       ├── LoginStudent.tsx
│   │       ├── ResultReport.tsx
│   │       ├── SectionBreakModal.tsx
│   │       └── .gitkeep
│   │
│   └── services/
│       ├── api.ts                 # Axios instance/interceptors
│       ├── db.ts                  # Dexie IndexedDB schema
│       ├── languageContext.tsx    # Context Bahasa
│       ├── syncQueue.ts           # Sinkronisasi jawaban IndexedDB
│       ├── themeContext.tsx       # Context tema
│       └── .gitkeep
│
├── public/
│   ├── 8Tg9xjvN_400x400-removebg-preview.png
│   ├── Template_ujian.xlsx        # Template import soal/peserta
│   ├── audio-sample.mp3
│   ├── audio-test-tone.wav
│   ├── bg-proctor.jpg
│   └── background.jpg
│
├── docs/
│   └── .gitkeep
│
└── dokumentasi/
    ├── db.md                      # Dokumentasi database
    ├── panduan.md                 # Panduan penggunaan
    ├── task.md                    # Catatan task pengembangan
    └── tech.md                    # Dokumen ini
```

**Catatan:** folder `node_modules/`, `dist/`, dan file `.env` sengaja tidak dilacak sesuai `.gitignore`, tetapi lokal bisa muncul setelah instalasi/build.

---

## 10. Tanggung Jawab File Penting

### Frontend

- `App.tsx`: daftar route dan provider global.
- `ExamCBT.tsx`: engine ujian utama, status soal, section, timer, dan jawaban.
- `StrictAudioPlayer.tsx`: pembatasan pemutaran audio Listening.
- `SplitReadingView.tsx`: tampilan wacana dan pertanyaan Reading secara berdampingan.
- `QuestionPalette.tsx`: navigasi nomor soal dan status jawaban/ragu-ragu.
- `SectionTimer.tsx`: indikator timer section.
- `api.ts`: autentikasi request, JWT, dan respons SEB.
- `db.ts`: schema Dexie.
- `syncQueue.ts`: antrean sinkronisasi jawaban ke backend.
- `languageContext.tsx` dan `themeContext.tsx`: state lintas halaman.

### Backend

- `index.js`: API server, route, SPA, dan static server.
- `database.js`: MySQL pool dan migrasi.
- `authController.js`: login dan pembuatan JWT.
- `examController.js`: prefetch soal, penerimaan jawaban, final submit.
- `scoringController.js`: hitung skor dan rekap.
- `questionController.js`: CRUD, upload, TTS, import bank soal.
- `sessionController.js`: sesi, token, broadcast email, statistik.
- `systemController.js`: pengaturan sistem, reset, backup, SEB config.

---

## 11. Konvensi Pengembangan

- Gunakan ESM untuk backend: `import`/`export`.
- Gunakan TypeScript/TSX untuk seluruh frontend baru.
- Gunakan alias `@/` untuk import absolut dari folder `src` bila perlu.
- Gunakan nama tabel dan field database berbahasa Indonesia yang sudah ada sebagai kompatibilitas.
- Jangan ubah nama field database tanpa migrasi dan perubahan controller/frontend.
- Semua route terproteksi harus memeriksa JWT sesuai peran: `pengawas` atau `mahasiswa`.
- Semua perubahan jawaban harus mempertahankan timestamp klien untuk mekanisme LWW.
- Audio/sertifikat statis disimpan di `api/static` dan diakses melalui route `/static`.
- Konfigurasi rahasia harus ada di `.env`, bukan di source code.
- Tambahkan migrasi baru secara berurutan, bukan mengubah migrasi lama yang mungkin sudah diterapkan.
- Setelah perubahan database, perbarui dump `db_stbtoefl.sql` dan dokumentasi `dokumentasi/db.md` jika struktur berubah.

---

## 12. Setup dari Nol

### Prasyarat

- Node.js 18 atau lebih baru.
- npm.
- MySQL/MariaDB.
- XAMPP atau server MySQL setara.
- Safe Exam Browser untuk mode ujian ketat.

### Langkah

```bash
cd STBTOEFL
npm install
cd api
npm install
cd ..
cp .env.example .env
```

Di Windows PowerShell, salin dengan:

```powershell
Copy-Item .env.example .env
```

Buat/siapkan MySQL dan jalankan:

```bash
cd api
npm run migrate
cd ..
npm run dev
```

Atau import `db_stbtoefl.sql` melalui phpMyAdmin.

---

## 13. Build dan Deployment

### Build frontend

```bash
npm run build
```

Hasil tersedia pada `dist/`. Express memuat folder ini saat proses dijalankan jika environment `NODE_ENV=production`.

### Production

- Set `NODE_ENV=production`.
- Set `PORT` sesuai provider hosting.
- Set koneksi database production.
- Set `JWT_SECRET` unik dan kuat.
- Aktifkan `SEB_STRICT=true` atau aktifkan `sebEnabled` melalui pengaturan jika lingkungan ujian benar-benar harus terkunci.
- Jalankan migration database sebelum membuka aplikasi.
- Konfirmasikan file `api/static/audio/` tersedia pada server production.

### cPanel

- `app.js` sudah disiapkan sebagai entry point Node.js cPanel.
- cPanel harus mengarah ke project root dan menjalankan entry point yang mengimpor `api/index.js`.
- Pastikan port/BASE_URL yang dijalankan sesuai proxy dan pengaturan cPanel.

---

## 14. Keamanan

- Password disimpan sebagai hash saat alur autentikasi yang tepat; jangan menambah mekanisme plaintext.
- JWT dipakai untuk kedua peran dengan `peran` di payload.
- Middleware memblokir token pengawas pada route mahasiswa dan sebaliknya.
- SEB strict dapat memblokir akses browser biasa.
- CORS saat ini terbuka melalui `cors()` pada API.
- Untuk production internet terbuka, batasi origin CORS dan validasi JWT secret.
- Limit JSON dan URL encoded: 10 MB.
- Gunakan backup database sebelum migrasi atau penghapusan massal.
- Aktifkan HTTPS dan pemblokiran akses jaringan yang tidak diperlukan pada laboratorium production.

---

## 15. Status dan Catatan Sinkronisasi Dokumentasi

Versi dokumen ini dibuat berdasarkan isi workspace aktual, termasuk package scripts, route aktual, database migration, dan seluruh daftar file/folder saat dokumentasi dibuat.

Bila source code berubah:

1. Perbarui daftar dependency pada bagian Teknologi.
2. Perbarui route pada `api/index.js` dan bagian Route API.
3. Perbarui route pada `src/App.tsx` dan bagian Route Frontend.
4. Tambahkan migrasi baru dan perbarui bagian Database.
5. Perbarui struktur direktori dan script package.
6. Jangan mengandalkan arsip `dist.zip` atau `deploy_cpanel.zip` sebagai source of truth; source code dan database migration adalah sumber utama.