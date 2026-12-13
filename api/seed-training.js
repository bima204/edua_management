/**
 * EduA Management — Seed Data Training (Pusat vs Cabang 1)
 * Menyiapkan data operasional, CRM, akademik, jadwal, tagihan,
 * jurnal double-entry seimbang, inventaris, ulasan, dan hasil ujian
 * yang BERBEDA antara PUSAT dan CBG01.
 *
 * Aman dijalankan ulang (idempotent untuk data training; akun pengguna
 * owner@edua.id, pusat@edua.id, cabang@edua.id tetap dipertahankan).
 */
import { pool } from './database.js';

function todayOffset(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function monthOffsetDate(monthsAgo = 0, day = 12) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const maxDay = new Date(yyyy, d.getMonth() + 1, 0).getDate();
  const dd = String(Math.min(day, maxDay)).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function ensureCoaForBranch(conn, cabangId) {
  const [existing] = await conn.query(
    'SELECT id, kode_akun FROM bagan_akun WHERE cabang_id = ?',
    [cabangId]
  );
  if (existing.length >= 16) {
    return Object.fromEntries(existing.map((r) => [r.kode_akun, r.id]));
  }

  const headers = [
    ['1-00000', 'ASET', 'aset', 'debet'],
    ['2-00000', 'KEWAJIBAN', 'kewajiban', 'kredit'],
    ['3-00000', 'MODAL', 'modal', 'kredit'],
    ['4-00000', 'PENDAPATAN', 'pendapatan', 'kredit'],
    ['5-00000', 'BEBAN OPERASIONAL', 'beban', 'debet'],
  ];

  const map = Object.fromEntries(existing.map((r) => [r.kode_akun, r.id]));
  for (const [kode, nama, tipe, normal] of headers) {
    if (!map[kode]) {
      const [res] = await conn.query(
        `INSERT INTO bagan_akun (cabang_id, induk_id, kode_akun, nama_akun, tipe_akun, saldo_normal, is_header, status_aktif)
         VALUES (?, NULL, ?, ?, ?, ?, 1, 1)`,
        [cabangId, kode, nama, tipe, normal]
      );
      map[kode] = res.insertId;
    }
  }

  const children = [
    ['1-10101', '1-00000', 'Kas Tunai', 'aset', 'debet'],
    ['1-10102', '1-00000', 'Bank BCA / Utama', 'aset', 'debet'],
    ['1-10103', '1-00000', 'Saldo Payment Gateway (QRIS/VA)', 'aset', 'debet'],
    ['1-10201', '1-00000', 'Piutang Siswa', 'aset', 'debet'],
    ['2-10101', '2-00000', 'Pendapatan Diterima Dimuka', 'kewajiban', 'kredit'],
    ['3-10101', '3-00000', 'Modal Disetor', 'modal', 'kredit'],
    ['4-10101', '4-00000', 'Pendapatan Jasa Bimbel', 'pendapatan', 'kredit'],
    ['4-10201', '4-00000', 'Pendapatan Lain-Lain (Buku/Modul)', 'pendapatan', 'kredit'],
    ['5-10101', '5-00000', 'Beban Gaji Karyawan Tetap', 'beban', 'debet'],
    ['5-10102', '5-00000', 'Beban Honor Tutor Tidak Tetap', 'beban', 'debet'],
    ['5-10201', '5-00000', 'Beban Operasional & Utilitas', 'beban', 'debet'],
  ];

  for (const [kode, indukKode, nama, tipe, normal] of children) {
    if (!map[kode]) {
      const [res] = await conn.query(
        `INSERT INTO bagan_akun (cabang_id, induk_id, kode_akun, nama_akun, tipe_akun, saldo_normal, is_header, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, 0, 1)`,
        [cabangId, map[indukKode], kode, nama, tipe, normal]
      );
      map[kode] = res.insertId;
    }
  }
  return map;
}

async function addJournal(conn, { cabangId, ref, tanggal, modul, idSumber, ket, createdBy, lines }) {
  const totalDebet = lines.reduce((s, l) => s + Number(l.debet || 0), 0);
  const totalKredit = lines.reduce((s, l) => s + Number(l.kredit || 0), 0);
  if (Math.abs(totalDebet - totalKredit) > 0.001 || totalDebet <= 0) {
    throw new Error(`Jurnal tidak seimbang (${ref}): D=${totalDebet} K=${totalKredit}`);
  }
  const [res] = await conn.query(
    `INSERT INTO jurnal_umum (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, id_sumber, keterangan, total_debet, total_kredit, dibuat_oleh)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [cabangId, ref, tanggal, modul, idSumber ? String(idSumber) : null, ket, totalDebet, totalKredit, createdBy]
  );
  for (const l of lines) {
    await conn.query(
      `INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan)
       VALUES (?, ?, ?, ?, ?)`,
      [res.insertId, l.akunId, l.debet || 0, l.kredit || 0, l.catatan || null]
    );
  }
  return res.insertId;
}

async function main() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Ambil ID cabang & pengguna eksisting
    const [cabangRows] = await conn.query('SELECT id, kode, nama FROM cabang ORDER BY id ASC');
    const pusat = cabangRows.find((c) => c.kode === 'PUSAT');
    const cbg1 = cabangRows.find((c) => c.kode === 'CBG01');
    if (!pusat || !cbg1) {
      throw new Error('Cabang PUSAT dan CBG01 harus sudah tersedia di tabel cabang.');
    }

    const [users] = await conn.query('SELECT id, email, cabang_id FROM pengguna');
    const ownerUser = users.find((u) => u.email === 'owner@edua.id') || users[0];
    const adminPusat = users.find((u) => u.email === 'pusat@edua.id') || ownerUser;
    const adminCabang = users.find((u) => u.email === 'cabang@edua.id') || ownerUser;

    // Perbarui alamat & telepon cabang agar informatif
    await conn.query(
      'UPDATE cabang SET alamat = ?, telepon = ? WHERE id = ?',
      ['Jl. Jend. Sudirman No. 45, Jakarta Selatan', '021-5550123', pusat.id]
    );
    await conn.query(
      'UPDATE cabang SET alamat = ?, telepon = ? WHERE id = ?',
      ['Jl. Margonda Raya No. 88, Depok', '021-7770456', cbg1.id]
    );

    // Pastikan COA 3-level ada untuk kedua cabang
    const coaPusat = await ensureCoaForBranch(conn, pusat.id);
    const coaCbg1 = await ensureCoaForBranch(conn, cbg1.id);

    // Bersihkan data operasional lama (bukan akun, peran, cabang, bagan_akun, pengaturan)
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    const tablesToReset = [
      'hasil_ujian_eksternal',
      'pengumuman',
      'presensi_pegawai',
      'ulasan_sesi',
      'hari_libur',
      'penjualan_lain',
      'barang_inventaris',
      'detail_jurnal',
      'jurnal_umum',
      'pembayaran',
      'tagihan',
      'pendaftaran_paket',
      'pengajuan_pengganti',
      'sesi_kelas',
      'prospek',
      'tutor',
      'siswa',
      'paket_belajar',
      'program_belajar',
      'mata_pelajaran',
      'tahun_ajaran',
      'area_presensi',
      'sumber_prospek',
      'komponen_gaji',
    ];
    for (const t of tablesToReset) {
      await conn.query(`TRUNCATE TABLE \`${t}\``);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    // ------------------------------------------------------------------------
    // 1. MASTER BERSAMA
    // ------------------------------------------------------------------------
    const sumberList = [
      'Instagram Ads',
      'Google Search',
      'Website Landing Page',
      'Rekomendasi Teman',
      'Kunjungan Langsung',
    ];
    const sumberIds = [];
    for (const s of sumberList) {
      const [r] = await conn.query('INSERT INTO sumber_prospek (nama, status_aktif) VALUES (?, 1)', [s]);
      sumberIds.push(r.insertId);
    }

    const komponenList = [
      ['Gaji Pokok Tetap', 'pendapatan', 'tetap', 3200000],
      ['Tunjangan Kehadiran', 'pendapatan', 'jumlah_presensi', 35000],
      ['Honor Mengajar Sesi', 'pendapatan', 'sesi_mengajar', 120000],
      ['Komisi Konversi Program', 'pendapatan', 'komisi_program', 100000],
      ['Potongan Keterlambatan', 'potongan', 'tetap', 50000],
    ];
    for (const [nama, tipe, sumber, nominal] of komponenList) {
      await conn.query(
        'INSERT INTO komponen_gaji (nama, tipe, sumber_hitung, nominal_default, status_aktif) VALUES (?, ?, ?, ?, 1)',
        [nama, tipe, sumber, nominal]
      );
    }

    const today = todayOffset(0);
    const taStart = '2026-07-01';
    const taEnd = '2026-12-31';

    // ------------------------------------------------------------------------
    // 2. DATA TRAINING: EDUA INDONESIA - PUSAT (PUSAT)
    // ------------------------------------------------------------------------
    await conn.query(
      'INSERT INTO tahun_ajaran (cabang_id, label, tanggal_mulai, tanggal_selesai, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [pusat.id, '2026/2027 Ganjil', taStart, taEnd]
    );

    const [areaPusatRes] = await conn.query(
      'INSERT INTO area_presensi (cabang_id, nama_area, latitude, longitude, radius_meter, keterangan) VALUES (?, ?, ?, ?, ?, ?)',
      [pusat.id, 'Gedung Pusat EduA - Sudirman', -6.2087634, 106.845599, 120, 'Radius presensi staf & tutor kantor pusat']
    );

    // Mapel Pusat
    const mapelPusatIds = {};
    for (const [kode, nama] of [
      ['ENG-GEN', 'General English'],
      ['ENG-TOEFL', 'TOEFL ITP Preparation'],
      ['ENG-IELTS', 'IELTS Intensive'],
      ['ENG-CONV', 'Conversation Club'],
    ]) {
      const [r] = await conn.query(
        'INSERT INTO mata_pelajaran (cabang_id, kode, nama, status_aktif) VALUES (?, ?, ?, 1)',
        [pusat.id, kode, nama]
      );
      mapelPusatIds[kode] = r.insertId;
    }

    // Program & Paket Pusat
    const [progP1] = await conn.query(
      'INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [pusat.id, 'Regular English Adult', 125000, 'Kelas bahasa Inggris umum dewasa & mahasiswa.']
    );
    const [progP2] = await conn.query(
      'INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [pusat.id, 'TOEFL & IELTS Mastery', 175000, 'Persiapan skor tinggi tes standar internasional.']
    );
    const [progP3] = await conn.query(
      'INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [pusat.id, 'Executive Conversation', 150000, 'Fokus kefasihan speaking untuk kebutuhan kerja.']
    );

    const [pktP1] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'General English 8 Sesi', 'kuota', 8, 45, 1200000, 'nominal', 125000, 1)`,
      [progP1.insertId, mapelPusatIds['ENG-GEN']]
    );
    const [pktP2] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'TOEFL ITP 12 Sesi', 'intensif', 12, 60, 2400000, 'nominal', 175000, 1)`,
      [progP2.insertId, mapelPusatIds['ENG-TOEFL']]
    );
    const [pktP3] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'IELTS Intensive 16 Sesi', 'intensif', 16, 60, 3600000, 'nominal', 200000, 1)`,
      [progP2.insertId, mapelPusatIds['ENG-IELTS']]
    );
    const [pktP4] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'Conversation Bulanan', 'bulanan', 8, 30, 950000, 'nominal', 140000, 1)`,
      [progP3.insertId, mapelPusatIds['ENG-CONV']]
    );

    // Siswa Pusat (8 aktif + 1 cuti)
    const siswaPusatData = [
      ['PST-2026-001', 'Raka Pratama', '081210001001', '081210002001', 'raka.p@mail.com', 'SMA Negeri 8 Jakarta', '12 SMA', 'aktif'],
      ['PST-2026-002', 'Nadia Kusuma', '081210001002', '081210002002', 'nadia.k@mail.com', 'Universitas Indonesia', 'Mahasiswa', 'aktif'],
      ['PST-2026-003', 'Bima Santoso', '081210001003', '081210002003', 'bima.s@mail.com', 'SMA LabSchool', '11 SMA', 'aktif'],
      ['PST-2026-004', 'Alya Putri', '081210001004', '081210002004', 'alya.p@mail.com', 'BINUS University', 'Mahasiswa', 'aktif'],
      ['PST-2026-005', 'Kevin Wijaya', '081210001005', '081210002005', 'kevin.w@mail.com', 'PT Mandiri Digital', 'Umum', 'aktif'],
      ['PST-2026-006', 'Siti Rahma', '081210001006', '081210002006', 'siti.r@mail.com', 'UIN Syarif Hidayatullah', 'Mahasiswa', 'aktif'],
      ['PST-2026-007', 'Dimas Arya', '081210001007', '081210002007', 'dimas.a@mail.com', 'SMA Negeri 3 Jakarta', '12 SMA', 'aktif'],
      ['PST-2026-008', 'Farah Diba', '081210001008', '081210002008', 'farah.d@mail.com', 'Telkom Corp Jakarta', 'Umum', 'aktif'],
      ['PST-2026-009', 'Hana Pertiwi', '081210001009', '081210002009', 'hana.p@mail.com', 'Universitas Trisakti', 'Mahasiswa', 'cuti'],
    ];
    const siswaPusatIds = [];
    for (const [nis, nama, telp, wali, email, sekolah, jenjang, status] of siswaPusatData) {
      const [r] = await conn.query(
        `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas, kode_akses_wali, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [pusat.id, nis, nama, telp, wali, email, sekolah, jenjang, String(Math.floor(100000 + Math.random() * 899999)), status]
      );
      siswaPusatIds.push(r.insertId);
    }

    // Tutor Pusat (2 tetap, 2 tidak_tetap)
    const tutorPusatData = [
      ['TUT-PST-001', 'Mr. Jonathan Lee', '081290001001', 'jonathan@edua.id', 'tetap', 175000],
      ['TUT-PST-002', 'Ms. Clara Wijaya', '081290001002', 'clara@edua.id', 'tetap', 165000],
      ['TUT-PST-003', 'Mr. Reza Mahendra', '081290001003', 'reza@edua.id', 'tidak_tetap', 140000],
      ['TUT-PST-004', 'Ms. Tania Saputri', '081290001004', 'tania@edua.id', 'tidak_tetap', 135000],
    ];
    const tutorPusatIds = [];
    for (const [nip, nama, telp, email, status, tarif] of tutorPusatData) {
      const [r] = await conn.query(
        `INSERT INTO tutor (cabang_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [pusat.id, nip, nama, telp, email, status, tarif]
      );
      tutorPusatIds.push(r.insertId);
    }

    // Prospek CRM Pusat (4 terbuka + 1 bergabung)
    await conn.query(
      `INSERT INTO prospek (cabang_id, sumber_id, penanggung_jawab_id, nama_lengkap, telepon, email, minat_mapel, tahap, jadwal_followup, jadwal_trial, siswa_id, catatan)
       VALUES
       (?, ?, ?, 'Bagas Saputra', '08561110001', 'bagas@mail.com', 'IELTS Intensive', 'baru', ?, NULL, NULL, 'Tanya jadwal kelas malam untuk persiapan beasiswa LPDP.'),
       (?, ?, ?, 'Intan Permatasari', '08561110002', 'intan@mail.com', 'TOEFL ITP Preparation', 'dihubungi', ?, NULL, NULL, 'Tertarik paket intensif 12 sesi.'),
       (?, ?, ?, 'Rendra Wijanarko', '08561110003', 'rendra@mail.com', 'Conversation Club', 'jadwal_trial', ?, ?, NULL, 'Trial class sudah dijadwalkan hari ini.'),
       (?, ?, ?, 'Salsa Nabila', '08561110004', 'salsa@mail.com', 'General English', 'selesai_trial', ?, NULL, NULL, 'Menunggu konfirmasi orang tua.'),
       (?, ?, ?, 'Raka Pratama', '081210001001', 'raka.p@mail.com', 'General English', 'bergabung', NULL, NULL, ?, 'Sudah resmi daftar dan aktif.')`,
      [
        pusat.id, sumberIds[0], adminPusat.id, `${todayOffset(1)} 10:00:00`,
        pusat.id, sumberIds[2], adminPusat.id, `${todayOffset(2)} 14:00:00`,
        pusat.id, sumberIds[1], adminPusat.id, `${todayOffset(0)} 15:00:00`, `${todayOffset(0)} 16:00:00`,
        pusat.id, sumberIds[3], adminPusat.id, `${todayOffset(1)} 11:00:00`,
        pusat.id, sumberIds[2], adminPusat.id, siswaPusatIds[0],
      ]
    );

    // Sesi Kelas Pusat (3 hari ini + riwayat + 1 pengajuan pengganti)
    const sesiPusatRes = [];
    const sesiPusatPlan = [
      [siswaPusatIds[0], mapelPusatIds['ENG-TOEFL'], tutorPusatIds[0], tutorPusatIds[0], 'Ruang A - Sudirman', `${today} 09:00:00`, `${today} 10:30:00`, 175000, 'selesai', 'Latihan Listening Part A & B.'],
      [siswaPusatIds[1], mapelPusatIds['ENG-IELTS'], tutorPusatIds[1], tutorPusatIds[1], 'Ruang B - Sudirman', `${today} 13:00:00`, `${today} 14:30:00`, 200000, 'berlangsung', 'Writing Task 2 essay structure.'],
      [siswaPusatIds[2], mapelPusatIds['ENG-GEN'], tutorPusatIds[2], tutorPusatIds[2], 'Ruang C - Sudirman', `${today} 16:00:00`, `${today} 17:30:00`, 140000, 'terjadwal', 'Grammar review tenses.'],
      [siswaPusatIds[3], mapelPusatIds['ENG-CONV'], tutorPusatIds[3], tutorPusatIds[3], 'Online Zoom', `${todayOffset(-2)} 19:00:00`, `${todayOffset(-2)} 20:30:00`, 135000, 'selesai', 'Business presentation roleplay.'],
      [siswaPusatIds[4], mapelPusatIds['ENG-TOEFL'], tutorPusatIds[0], tutorPusatIds[2], 'Ruang A - Sudirman', `${todayOffset(-5)} 10:00:00`, `${todayOffset(-5)} 11:30:00`, 175000, 'selesai', 'Reading comprehension drills (tutor pengganti).'],
    ];
    for (const row of sesiPusatPlan) {
      const [r] = await conn.query(
        `INSERT INTO sesi_kelas (cabang_id, siswa_id, mapel_id, tutor_utama_id, tutor_aktual_id, nama_lokasi, waktu_mulai, waktu_selesai, nominal_honor, status, catatan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [pusat.id, ...row]
      );
      sesiPusatRes.push(r.insertId);
    }

    await conn.query(
      `INSERT INTO pengajuan_pengganti (sesi_id, tutor_asal_id, tutor_pengganti_id, mode_bagi_honor, persen_pengganti, alasan, status)
       VALUES (?, ?, ?, 'alih_penuh', 100.00, 'Tutor utama ada rapat kurikulum pusat.', 'menunggu')`,
      [sesiPusatRes[2], tutorPusatIds[2], tutorPusatIds[3]]
    );

    // Pendaftaran Paket, Tagihan & Pembayaran Pusat
    const tagihanPusatPlan = [
      { idx: 0, pkt: pktP2.insertId, sesi: 12, sisa: 7, total: 2400000, bayar: 2400000, status: 'lunas', tgl: monthOffsetDate(0, 3), metode: 'transfer_manual' },
      { idx: 1, pkt: pktP3.insertId, sesi: 16, sisa: 12, total: 3600000, bayar: 3600000, status: 'lunas', tgl: monthOffsetDate(0, 5), metode: 'qris_dinamis' },
      { idx: 2, pkt: pktP1.insertId, sesi: 8, sisa: 6, total: 1200000, bayar: 600000, status: 'sebagian', tgl: monthOffsetDate(0, 7), metode: 'virtual_account' },
      { idx: 3, pkt: pktP4.insertId, sesi: 8, sisa: 5, total: 950000, bayar: 0, status: 'belum_lunas', tgl: todayOffset(5), metode: null },
      { idx: 4, pkt: pktP2.insertId, sesi: 12, sisa: 4, total: 2400000, bayar: 2400000, status: 'lunas', tgl: monthOffsetDate(1, 10), metode: 'transfer_manual' },
      { idx: 5, pkt: pktP3.insertId, sesi: 16, sisa: 6, total: 3600000, bayar: 3600000, status: 'lunas', tgl: monthOffsetDate(1, 18), metode: 'virtual_account' },
      { idx: 6, pkt: pktP1.insertId, sesi: 8, sisa: 2, total: 1200000, bayar: 1200000, status: 'lunas', tgl: monthOffsetDate(2, 12), metode: 'tunai' },
      { idx: 7, pkt: pktP3.insertId, sesi: 16, sisa: 3, total: 3600000, bayar: 3600000, status: 'lunas', tgl: monthOffsetDate(2, 20), metode: 'transfer_manual' },
    ];

    for (let i = 0; i < tagihanPusatPlan.length; i++) {
      const item = tagihanPusatPlan[i];
      const [reg] = await conn.query(
        `INSERT INTO pendaftaran_paket (cabang_id, siswa_id, paket_id, total_sesi, sisa_sesi, tanggal_kadaluarsa, status)
         VALUES (?, ?, ?, ?, ?, ?, 'aktif')`,
        [pusat.id, siswaPusatIds[item.idx], item.pkt, item.sesi, item.sisa, todayOffset(45)]
      );
      const noInv = `INV-PST-2026-${String(i + 1).padStart(3, '0')}`;
      const [inv] = await conn.query(
        `INSERT INTO tagihan (cabang_id, nomor_tagihan, siswa_id, pendaftaran_id, total_tagihan, total_dibayar, jatuh_tempo, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [pusat.id, noInv, siswaPusatIds[item.idx], reg.insertId, item.total, item.bayar, item.tgl, item.status]
      );
      if (item.bayar > 0 && item.metode) {
        await conn.query(
          `INSERT INTO pembayaran (tagihan_id, metode, referensi_gateway, nominal, status, diverifikasi_oleh, dibayar_pada)
           VALUES (?, ?, ?, ?, 'terverifikasi', ?, ?)`,
          [inv.insertId, item.metode, `REF-PST-${i + 1}-${Date.now()}`, item.bayar, adminPusat.id, `${item.tgl} 10:15:00`]
        );
        const kasAkun = item.metode === 'tunai' ? coaPusat['1-10101'] : coaPusat['1-10102'];
        await addJournal(conn, {
          cabangId: pusat.id,
          ref: `JU-PST-INV-${String(i + 1).padStart(3, '0')}`,
          tanggal: item.tgl,
          modul: 'pembayaran',
          idSumber: inv.insertId,
          ket: `Pembayaran ${noInv} — ${siswaPusatData[item.idx][1]}`,
          createdBy: adminPusat.id,
          lines: [
            { akunId: kasAkun, debet: item.bayar, catatan: `Terima via ${item.metode}` },
            { akunId: coaPusat['4-10101'], kredit: item.bayar, catatan: `Pendapatan Jasa Bimbel` },
          ],
        });
      }
    }

    // Modal Awal & Beban Operasional/Gaji Pusat (3 bulan)
    await addJournal(conn, {
      cabangId: pusat.id,
      ref: 'JU-PST-MODAL-001',
      tanggal: monthOffsetDate(2, 1),
      modul: 'modal',
      idSumber: 'INIT',
      ket: 'Setoran modal operasional EduA Pusat',
      createdBy: ownerUser.id,
      lines: [
        { akunId: coaPusat['1-10102'], debet: 50000000 },
        { akunId: coaPusat['3-10101'], kredit: 50000000 },
      ],
    });

    const bebanPusat = [
      ['JU-PST-BBN-001', monthOffsetDate(2, 25), '5-10101', 2100000, 'Gaji tutor tetap Pusat (2 bulan lalu)'],
      ['JU-PST-BBN-002', monthOffsetDate(2, 26), '5-10201', 850000, 'Listrik, internet & kebersihan Pusat'],
      ['JU-PST-BBN-003', monthOffsetDate(1, 25), '5-10101', 2150000, 'Gaji tutor tetap Pusat (bulan lalu)'],
      ['JU-PST-BBN-004', monthOffsetDate(1, 26), '5-10102', 1100000, 'Honor tutor tidak tetap Pusat'],
      ['JU-PST-BBN-005', monthOffsetDate(0, 6), '5-10101', 2150000, 'Gaji tutor tetap Pusat (bulan ini)'],
      ['JU-PST-BBN-006', monthOffsetDate(0, 8), '5-10102', 1000000, 'Honor tutor tidak tetap Pusat (bulan ini)'],
      ['JU-PST-BBN-007', monthOffsetDate(0, 10), '5-10201', 1500000, 'Sewa fasilitas & utilitas Pusat'],
    ];
    for (const [ref, tgl, kodeBeban, nominal, ket] of bebanPusat) {
      await addJournal(conn, {
        cabangId: pusat.id,
        ref,
        tanggal: tgl,
        modul: kodeBeban === '5-10201' ? 'pengeluaran' : 'payroll',
        idSumber: ref,
        ket,
        createdBy: adminPusat.id,
        lines: [
          { akunId: coaPusat[kodeBeban], debet: nominal },
          { akunId: coaPusat['1-10102'], kredit: nominal },
        ],
      });
    }

    // Inventaris & Penjualan Lain Pusat
    const [brgP1] = await conn.query(
      `INSERT INTO barang_inventaris (cabang_id, kode_barang, nama_barang, kategori, harga_jual, stok, batas_minimum, status_aktif)
       VALUES (?, 'PST-BK-001', 'Buku Strategi TOEFL ITP', 'Modul / Buku', 175000, 24, 5, 1)`,
      [pusat.id]
    );
    const [brgP2] = await conn.query(
      `INSERT INTO barang_inventaris (cabang_id, kode_barang, nama_barang, kategori, harga_jual, stok, batas_minimum, status_aktif)
       VALUES (?, 'PST-BK-002', 'Modul IELTS Writing & Speaking', 'Modul / Buku', 225000, 15, 5, 1)`,
      [pusat.id]
    );
    await conn.query(
      `INSERT INTO penjualan_lain (cabang_id, barang_id, siswa_id, jumlah, harga_satuan, total_nominal, metode, keterangan)
       VALUES (?, ?, ?, 2, 175000, 350000, 'qris_dinamis', 'Pembelian modul TOEFL'),
              (?, ?, ?, 2, 225000, 450000, 'transfer_manual', 'Pembelian modul IELTS')`,
      [pusat.id, brgP1.insertId, siswaPusatIds[0], pusat.id, brgP2.insertId, siswaPusatIds[1]]
    );
    await addJournal(conn, {
      cabangId: pusat.id,
      ref: 'JU-PST-LAIN-001',
      tanggal: monthOffsetDate(0, 9),
      modul: 'penjualan_lain',
      idSumber: 'LAIN-PST',
      ket: 'Penjualan modul & buku EduA Pusat',
      createdBy: adminPusat.id,
      lines: [
        { akunId: coaPusat['1-10102'], debet: 800000 },
        { akunId: coaPusat['4-10201'], kredit: 800000 },
      ],
    });

    // Ulasan, Hari Libur, Pengumuman, Presensi, Exam Pusat
    await conn.query(
      `INSERT INTO ulasan_sesi (sesi_id, siswa_id, tutor_id, arah_ulasan, rating, komentar)
       VALUES (?, ?, ?, 'siswa_ke_tutor', 5, 'Penjelasan Mr. Jonathan sangat runtut dan mudah dipahami.'),
              (?, ?, ?, 'tutor_ke_siswa', 5, 'Raka aktif berdiskusi dan peningkatan skor listening cepat.'),
              (?, ?, ?, 'siswa_ke_tutor', 4, 'Sesi speaking interaktif dan menyenangkan.')`,
      [
        sesiPusatRes[0], siswaPusatIds[0], tutorPusatIds[0],
        sesiPusatRes[0], siswaPusatIds[0], tutorPusatIds[0],
        sesiPusatRes[3], siswaPusatIds[3], tutorPusatIds[3],
      ]
    );
    await conn.query(
      `INSERT INTO hari_libur (cabang_id, tanggal, nama_libur, sumber)
       VALUES (?, '2026-12-25', 'Hari Raya Natal', 'Nasional'),
              (?, '2027-01-01', 'Tahun Baru Masehi', 'Nasional')`,
      [pusat.id, pusat.id]
    );
    await conn.query(
      `INSERT INTO pengumuman (cabang_id, judul, isi, audiens, status_aktif)
       VALUES (?, 'Tryout TOEFL ITP Akhir Tahun', 'Simulasi TOEFL resmi diselenggarakan Sabtu depan di Gedung Pusat.', 'semua', 1),
              (?, 'Deadline Rekap Honor Tutor', 'Mohon seluruh tutor memastikan status sesi selesai sebelum tanggal 25.', 'tutor', 1)`,
      [pusat.id, pusat.id]
    );
    await conn.query(
      `INSERT INTO presensi_pegawai (pengguna_id, area_id, jenis, latitude, longitude, jarak_meter, dalam_radius, catatan)
       VALUES (?, ?, 'masuk', -6.2087500, 106.8456100, 14, 1, 'Check-in pagi kantor pusat')`,
      [adminPusat.id, areaPusatRes.insertId]
    );
    await conn.query(
      `INSERT INTO hasil_ujian_eksternal (cabang_id, siswa_id, referensi_exam, nama_peserta, email_peserta, nama_ujian, skor_listening, skor_structure, skor_reading, skor_total, level_cefr, selesai_pada)
       VALUES (?, ?, 'EXM-PST-001', 'Raka Pratama', 'raka.p@mail.com', 'TOEFL ITP Prediction', 58, 56, 59, 577, 'B2', ?),
              (?, ?, 'EXM-PST-002', 'Nadia Kusuma', 'nadia.k@mail.com', 'IELTS Mock Test', 68, 65, 67, 620, 'C1', ?)`,
      [pusat.id, siswaPusatIds[0], `${todayOffset(-3)} 14:00:00`, pusat.id, siswaPusatIds[1], `${todayOffset(-1)} 16:30:00`]
    );

    // ------------------------------------------------------------------------
    // 3. DATA TRAINING: EDUA CABANG 1 (CBG01) — BERBEDA DARI PUSAT
    // ------------------------------------------------------------------------
    await conn.query(
      'INSERT INTO tahun_ajaran (cabang_id, label, tanggal_mulai, tanggal_selesai, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [cbg1.id, '2026/2027 Ganjil', taStart, taEnd]
    );

    const [areaCbgRes] = await conn.query(
      'INSERT INTO area_presensi (cabang_id, nama_area, latitude, longitude, radius_meter, keterangan) VALUES (?, ?, ?, ?, ?, ?)',
      [cbg1.id, 'EduA Cabang 1 - Margonda', -6.3728210, 106.8322290, 100, 'Radius presensi staf & tutor Depok']
    );

    // Mapel Cabang 1
    const mapelCbgIds = {};
    for (const [kode, nama] of [
      ['ENG-KIDS', 'English for Kids'],
      ['ENG-SMP', 'English Junior High'],
      ['MATH-EN', 'Bilingual Mathematics'],
    ]) {
      const [r] = await conn.query(
        'INSERT INTO mata_pelajaran (cabang_id, kode, nama, status_aktif) VALUES (?, ?, ?, 1)',
        [cbg1.id, kode, nama]
      );
      mapelCbgIds[kode] = r.insertId;
    }

    // Program & Paket Cabang 1
    const [progC1] = await conn.query(
      'INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [cbg1.id, 'Kids & Teens English', 100000, 'Belajar bahasa Inggris seru untuk SD & SMP.']
    );
    const [progC2] = await conn.query(
      'INSERT INTO program_belajar (cabang_id, nama, honor_default_tutor, deskripsi, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [cbg1.id, 'Bilingual Academic', 115000, 'Pendampingan matematika bilingual kurikulum nasional & Cambridge.']
    );

    const [pktC1] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'Kids Fun English 8 Sesi', 'kuota', 8, 30, 850000, 'nominal', 100000, 1)`,
      [progC1.insertId, mapelCbgIds['ENG-KIDS']]
    );
    const [pktC2] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'Teens Grammar 8 Sesi', 'bulanan', 8, 30, 1050000, 'nominal', 110000, 1)`,
      [progC1.insertId, mapelCbgIds['ENG-SMP']]
    );
    const [pktC3] = await conn.query(
      `INSERT INTO paket_belajar (program_id, mapel_id, nama, tipe_tagihan, jumlah_sesi, masa_berlaku_hari, harga, tipe_bagi_hasil_tutor, nilai_bagi_hasil_tutor, status_aktif)
       VALUES (?, ?, 'Bilingual Math 10 Sesi', 'kuota', 10, 45, 1350000, 'nominal', 115000, 1)`,
      [progC2.insertId, mapelCbgIds['MATH-EN']]
    );

    // Siswa Cabang 1 (5 aktif)
    const siswaCbgData = [
      ['CB1-2026-001', 'Arkan Maulana', '081310001001', '081310002001', 'arkan.m@mail.com', 'SDIT Nurul Fikri', '5 SD', 'aktif'],
      ['CB1-2026-002', 'Zahra Aulia', '081310001002', '081310002002', 'zahra.a@mail.com', 'SMP Negeri 1 Depok', '8 SMP', 'aktif'],
      ['CB1-2026-003', 'Rafi Akbar', '081310001003', '081310002003', 'rafi.a@mail.com', 'SD Al-Azhar 46', '6 SD', 'aktif'],
      ['CB1-2026-004', 'Meysa Kartika', '081310001004', '081310002004', 'meysa.k@mail.com', 'SMP Mardiyuana', '9 SMP', 'aktif'],
      ['CB1-2026-005', 'Gilang Ramadhan', '081310001005', '081310002005', 'gilang.r@mail.com', 'SMP Negeri 2 Depok', '7 SMP', 'aktif'],
    ];
    const siswaCbgIds = [];
    for (const [nis, nama, telp, wali, email, sekolah, jenjang, status] of siswaCbgData) {
      const [r] = await conn.query(
        `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, telepon_wali, email, asal_sekolah, jenjang_kelas, kode_akses_wali, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [cbg1.id, nis, nama, telp, wali, email, sekolah, jenjang, String(Math.floor(100000 + Math.random() * 899999)), status]
      );
      siswaCbgIds.push(r.insertId);
    }

    // Tutor Cabang 1 (1 tetap, 1 tidak_tetap)
    const tutorCbgData = [
      ['TUT-CB1-001', 'Ms. Dinda Permata', '081390001001', 'dinda@edua.id', 'tetap', 110000],
      ['TUT-CB1-002', 'Mr. Fajar Nugroho', '081390001002', 'fajar@edua.id', 'tidak_tetap', 100000],
    ];
    const tutorCbgIds = [];
    for (const [nip, nama, telp, email, status, tarif] of tutorCbgData) {
      const [r] = await conn.query(
        `INSERT INTO tutor (cabang_id, nip, nama_lengkap, telepon, email, status_kepegawaian, tarif_per_sesi, status_aktif)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [cbg1.id, nip, nama, telp, email, status, tarif]
      );
      tutorCbgIds.push(r.insertId);
    }

    // Prospek CRM Cabang 1 (3 terbuka)
    await conn.query(
      `INSERT INTO prospek (cabang_id, sumber_id, penanggung_jawab_id, nama_lengkap, telepon, email, minat_mapel, tahap, jadwal_followup, jadwal_trial, catatan)
       VALUES
       (?, ?, ?, 'Naufal Hakim', '08572220001', 'naufal@mail.com', 'English for Kids', 'baru', ?, NULL, 'Rekomendasi dari wali murid Arkan.'),
       (?, ?, ?, 'Kirana Putri', '08572220002', 'kirana@mail.com', 'Bilingual Mathematics', 'dihubungi', ?, NULL, 'Menanyakan jadwal sore hari Selasa & Kamis.'),
       (?, ?, ?, 'Daffa Pratama', '08572220003', 'daffa@mail.com', 'English Junior High', 'jadwal_trial', ?, ?, 'Orang tua akan mengantar langsung ke Cabang 1.')`,
      [
        cbg1.id, sumberIds[3], adminCabang.id, `${todayOffset(1)} 09:30:00`,
        cbg1.id, sumberIds[4], adminCabang.id, `${todayOffset(2)} 13:30:00`,
        cbg1.id, sumberIds[0], adminCabang.id, `${todayOffset(0)} 14:00:00`, `${todayOffset(1)} 15:30:00`,
      ]
    );

    // Sesi Kelas Cabang 1 (2 hari ini + riwayat)
    const sesiCbgRes = [];
    const sesiCbgPlan = [
      [siswaCbgIds[0], mapelCbgIds['ENG-KIDS'], tutorCbgIds[0], tutorCbgIds[0], 'Ruang 1 - Margonda', `${today} 14:00:00`, `${today} 15:00:00`, 100000, 'terjadwal', 'Vocabulary animals & phonics.'],
      [siswaCbgIds[1], mapelCbgIds['ENG-SMP'], tutorCbgIds[1], tutorCbgIds[1], 'Ruang 2 - Margonda', `${today} 16:00:00`, `${today} 17:30:00`, 110000, 'terjadwal', 'Simple past vs present perfect.'],
      [siswaCbgIds[2], mapelCbgIds['MATH-EN'], tutorCbgIds[0], tutorCbgIds[0], 'Ruang 1 - Margonda', `${todayOffset(-1)} 15:00:00`, `${todayOffset(-1)} 16:30:00`, 115000, 'selesai', 'Fractions & word problems in English.'],
      [siswaCbgIds[3], mapelCbgIds['ENG-SMP'], tutorCbgIds[1], tutorCbgIds[1], 'Ruang 2 - Margonda', `${todayOffset(-3)} 16:00:00`, `${todayOffset(-3)} 17:30:00`, 110000, 'selesai', 'Reading narrative text.'],
    ];
    for (const row of sesiCbgPlan) {
      const [r] = await conn.query(
        `INSERT INTO sesi_kelas (cabang_id, siswa_id, mapel_id, tutor_utama_id, tutor_aktual_id, nama_lokasi, waktu_mulai, waktu_selesai, nominal_honor, status, catatan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [cbg1.id, ...row]
      );
      sesiCbgRes.push(r.insertId);
    }

    // Tagihan & Pembayaran Cabang 1
    const tagihanCbgPlan = [
      { idx: 0, pkt: pktC1.insertId, sesi: 8, sisa: 5, total: 850000, bayar: 850000, status: 'lunas', tgl: monthOffsetDate(0, 4), metode: 'tunai' },
      { idx: 1, pkt: pktC2.insertId, sesi: 8, sisa: 6, total: 1050000, bayar: 1050000, status: 'lunas', tgl: monthOffsetDate(0, 6), metode: 'qris_dinamis' },
      { idx: 2, pkt: pktC3.insertId, sesi: 10, sisa: 7, total: 1350000, bayar: 1350000, status: 'lunas', tgl: monthOffsetDate(0, 9), metode: 'transfer_manual' },
      { idx: 3, pkt: pktC2.insertId, sesi: 8, sisa: 4, total: 1050000, bayar: 500000, status: 'sebagian', tgl: todayOffset(4), metode: 'tunai' },
      { idx: 4, pkt: pktC3.insertId, sesi: 10, sisa: 3, total: 1350000, bayar: 1350000, status: 'lunas', tgl: monthOffsetDate(1, 14), metode: 'transfer_manual' },
    ];
    for (let i = 0; i < tagihanCbgPlan.length; i++) {
      const item = tagihanCbgPlan[i];
      const [reg] = await conn.query(
        `INSERT INTO pendaftaran_paket (cabang_id, siswa_id, paket_id, total_sesi, sisa_sesi, tanggal_kadaluarsa, status)
         VALUES (?, ?, ?, ?, ?, ?, 'aktif')`,
        [cbg1.id, siswaCbgIds[item.idx], item.pkt, item.sesi, item.sisa, todayOffset(30)]
      );
      const noInv = `INV-CB1-2026-${String(i + 1).padStart(3, '0')}`;
      const [inv] = await conn.query(
        `INSERT INTO tagihan (cabang_id, nomor_tagihan, siswa_id, pendaftaran_id, total_tagihan, total_dibayar, jatuh_tempo, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [cbg1.id, noInv, siswaCbgIds[item.idx], reg.insertId, item.total, item.bayar, item.tgl, item.status]
      );
      if (item.bayar > 0 && item.metode) {
        await conn.query(
          `INSERT INTO pembayaran (tagihan_id, metode, referensi_gateway, nominal, status, diverifikasi_oleh, dibayar_pada)
           VALUES (?, ?, ?, ?, 'terverifikasi', ?, ?)`,
          [inv.insertId, item.metode, `REF-CB1-${i + 1}-${Date.now()}`, item.bayar, adminCabang.id, `${item.tgl} 14:20:00`]
        );
        const kasAkun = item.metode === 'tunai' ? coaCbg1['1-10101'] : coaCbg1['1-10102'];
        await addJournal(conn, {
          cabangId: cbg1.id,
          ref: `JU-CB1-INV-${String(i + 1).padStart(3, '0')}`,
          tanggal: item.tgl,
          modul: 'pembayaran',
          idSumber: inv.insertId,
          ket: `Pembayaran ${noInv} — ${siswaCbgData[item.idx][1]}`,
          createdBy: adminCabang.id,
          lines: [
            { akunId: kasAkun, debet: item.bayar, catatan: `Terima via ${item.metode}` },
            { akunId: coaCbg1['4-10101'], kredit: item.bayar, catatan: `Pendapatan Jasa Bimbel` },
          ],
        });
      }
    }

    // Modal Awal & Pendapatan Bulan Sebelumnya + Beban Cabang 1
    await addJournal(conn, {
      cabangId: cbg1.id,
      ref: 'JU-CB1-MODAL-001',
      tanggal: monthOffsetDate(2, 1),
      modul: 'modal',
      idSumber: 'INIT',
      ket: 'Setoran modal operasional EduA Cabang 1',
      createdBy: ownerUser.id,
      lines: [
        { akunId: coaCbg1['1-10102'], debet: 25000000 },
        { akunId: coaCbg1['3-10101'], kredit: 25000000 },
      ],
    });
    await addJournal(conn, {
      cabangId: cbg1.id,
      ref: 'JU-CB1-HIST-001',
      tanggal: monthOffsetDate(2, 15),
      modul: 'pembayaran',
      idSumber: 'HIST-CB1',
      ket: 'Pendapatan bimbel kolektif Cabang 1 (2 bulan lalu)',
      createdBy: adminCabang.id,
      lines: [
        { akunId: coaCbg1['1-10102'], debet: 3350000 },
        { akunId: coaCbg1['4-10101'], kredit: 3350000 },
      ],
    });

    const bebanCbg = [
      ['JU-CB1-BBN-001', monthOffsetDate(2, 25), '5-10101', 1050000, 'Gaji tutor tetap Cabang 1 (2 bulan lalu)'],
      ['JU-CB1-BBN-002', monthOffsetDate(1, 25), '5-10101', 1050000, 'Gaji tutor tetap Cabang 1 (bulan lalu)'],
      ['JU-CB1-BBN-003', monthOffsetDate(1, 26), '5-10201', 550000, 'Utilitas & internet Cabang 1'],
      ['JU-CB1-BBN-004', monthOffsetDate(0, 6), '5-10101', 1100000, 'Gaji tutor tetap Cabang 1 (bulan ini)'],
      ['JU-CB1-BBN-005', monthOffsetDate(0, 8), '5-10102', 900000, 'Honor tutor tidak tetap Cabang 1 (bulan ini)'],
      ['JU-CB1-BBN-006', monthOffsetDate(0, 10), '5-10201', 600000, 'Operasional & alat tulis Cabang 1'],
    ];
    for (const [ref, tgl, kodeBeban, nominal, ket] of bebanCbg) {
      await addJournal(conn, {
        cabangId: cbg1.id,
        ref,
        tanggal: tgl,
        modul: kodeBeban === '5-10201' ? 'pengeluaran' : 'payroll',
        idSumber: ref,
        ket,
        createdBy: adminCabang.id,
        lines: [
          { akunId: coaCbg1[kodeBeban], debet: nominal },
          { akunId: coaCbg1['1-10102'], kredit: nominal },
        ],
      });
    }

    // Inventaris & Penjualan Lain Cabang 1
    const [brgC1] = await conn.query(
      `INSERT INTO barang_inventaris (cabang_id, kode_barang, nama_barang, kategori, harga_jual, stok, batas_minimum, status_aktif)
       VALUES (?, 'CB1-BK-001', 'Workbook Kids Level 1', 'Modul / Buku', 120000, 18, 5, 1)`,
      [cbg1.id]
    );
    await conn.query(
      `INSERT INTO penjualan_lain (cabang_id, barang_id, siswa_id, jumlah, harga_satuan, total_nominal, metode, keterangan)
       VALUES (?, ?, ?, 4, 120000, 480000, 'tunai', 'Pembelian workbook kelas Kids')`,
      [cbg1.id, brgC1.insertId, siswaCbgIds[0]]
    );
    await addJournal(conn, {
      cabangId: cbg1.id,
      ref: 'JU-CB1-LAIN-001',
      tanggal: monthOffsetDate(0, 7),
      modul: 'penjualan_lain',
      idSumber: 'LAIN-CB1',
      ket: 'Penjualan workbook EduA Cabang 1',
      createdBy: adminCabang.id,
      lines: [
        { akunId: coaCbg1['1-10101'], debet: 480000 },
        { akunId: coaCbg1['4-10201'], kredit: 480000 },
      ],
    });

    // Ulasan, Hari Libur, Pengumuman, Presensi, Exam Cabang 1
    await conn.query(
      `INSERT INTO ulasan_sesi (sesi_id, siswa_id, tutor_id, arah_ulasan, rating, komentar)
       VALUES (?, ?, ?, 'tutor_ke_siswa', 5, 'Rafi sangat antusias mengerjakan soal pecahan bilingual.'),
              (?, ?, ?, 'siswa_ke_tutor', 5, 'Ms. Dinda sabar dan membuat kelas terasa menyenangkan.')`,
      [
        sesiCbgRes[2], siswaCbgIds[2], tutorCbgIds[0],
        sesiCbgRes[2], siswaCbgIds[2], tutorCbgIds[0],
      ]
    );
    await conn.query(
      `INSERT INTO hari_libur (cabang_id, tanggal, nama_libur, sumber)
       VALUES (?, '2026-12-25', 'Hari Raya Natal', 'Nasional'),
              (?, '2027-01-01', 'Tahun Baru Masehi', 'Nasional')`,
      [cbg1.id, cbg1.id]
    );
    await conn.query(
      `INSERT INTO pengumuman (cabang_id, judul, isi, audiens, status_aktif)
       VALUES (?, 'Kelas Kreatif Kids Akhir Semester', 'Orang tua diundang hadir pada sesi showcase hari Sabtu di Cabang 1.', 'semua', 1)`,
      [cbg1.id]
    );
    await conn.query(
      `INSERT INTO presensi_pegawai (pengguna_id, area_id, jenis, latitude, longitude, jarak_meter, dalam_radius, catatan)
       VALUES (?, ?, 'masuk', -6.3728100, 106.8322400, 12, 1, 'Check-in pagi Cabang 1')`,
      [adminCabang.id, areaCbgRes.insertId]
    );
    await conn.query(
      `INSERT INTO hasil_ujian_eksternal (cabang_id, siswa_id, referensi_exam, nama_peserta, email_peserta, nama_ujian, skor_listening, skor_structure, skor_reading, skor_total, level_cefr, selesai_pada)
       VALUES (?, ?, 'EXM-CB1-001', 'Zahra Aulia', 'zahra.a@mail.com', 'Placement Test Teens', 46, 44, 48, 460, 'A2', ?)`,
      [cbg1.id, siswaCbgIds[1], `${todayOffset(-2)} 15:30:00`]
    );

    await conn.commit();
    console.log('✅ Training seed selesai! Data PUSAT dan CBG01 telah terisi berbeda & jurnal 100% seimbang.');
  } catch (err) {
    await conn.rollback();
    console.error('❌ Gagal menjalankan training seed:', err);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

main();
