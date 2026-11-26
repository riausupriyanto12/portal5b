# PRD — Portal Pembelajaran Kelas 5B SD Negeri Gebang 04

**Versi:** 1.0 Final
**Tanggal:** 25 November 2026
**Platform:** Aplikasi web berbasis Google Apps Script (GAS) + Google Sheets (database) + Google Drive (berkas)

---

## 1. Ringkasan Eksekutif

Portal Pembelajaran Kelas 5B SD Negeri Gebang 04 adalah aplikasi web yang dapat dibuka dengan cepat di komputer, HP, dan tablet. Aplikasi ini menjadi sarana pembelajaran bagi guru, murid, dan orang tua. Guru dan admin mengelola profil kelas, data murid, materi, tugas, ujian online, nilai, dan pengumuman. Murid dan orang tua memantau materi, tugas, ujian, nilai, dan pengumuman dari satu tempat. Pengguna sekitar 30 murid, ditambah guru dan admin.

## 2. Latar Belakang & Tujuan Produk

**Latar belakang:** Pembelajaran kelas 5B membutuhkan satu tempat terpusat untuk materi, tugas, ujian, dan nilai, agar murid dan orang tua tidak perlu mencari informasi di berbagai kanal.

**Tujuan:**
1. Menyediakan akses materi dan tugas yang mudah dan cepat di berbagai perangkat.
2. Mempermudah guru mencatat dan merekap tugas, ujian, dan nilai.
3. Memudahkan murid dan orang tua memantau perkembangan belajar.
4. Menyediakan identitas kelas yang rapi dan konsisten dengan gaya visual sekolah.

**Di luar cakupan:**
- Pengiriman email atau notifikasi otomatis.
- Murid mengunggah berkas (foto atau PDF hasil tugas).
- Penilaian otomatis ujian pilihan ganda (nilai dimasukkan manual oleh guru).
- Akses dari luar akun (aplikasi tertutup hanya untuk pemilik akun).

## 3. Target Pengguna & Matriks Hak Akses

### 3.1 Pengguna

| Peran | Akun default | Keterangan |
|---|---|---|
| Admin | username `admin`, password `admin123` | Kontrol penuh, termasuk Kontrol Pengguna |
| Guru | username `guru`, password `guru123` | Mengelola data kelas dan pembelajaran |
| Murid | username = nama lengkap huruf kapital, password = NISN | Melihat materi, tugas, ujian, nilai, dan pengumuman |

Orang tua memakai akun murid yang bersangkutan untuk memantau perkembangan anak.

### 3.2 Matriks Hak Akses

| Menu | Admin | Guru | Murid |
|---|---|---|---|
| Profil Kelas | Tambah/Edit/Hapus/Batal/Simpan | Tambah/Edit/Hapus/Batal/Simpan | Lihat |
| Murid | Tambah/Edit/Hapus/Batal/Simpan, Ekspor/Impor Excel | Tambah/Edit/Hapus/Batal/Simpan, Ekspor/Impor Excel | Pantau Riwayat (data murid sekelas) |
| Materi | Tambah/Edit/Hapus/Batal/Simpan | Tambah/Edit/Hapus/Batal/Simpan | Akses tautan materi |
| Tugas | Tambah/Edit/Hapus/Batal/Simpan, Rekap Tugas | Tambah/Edit/Hapus/Batal/Simpan, Rekap Tugas | Akses tautan tugas sebelum deadline |
| Ujian Online | Tambah/Edit/Hapus/Batal/Simpan, Rekap Ujian | Tambah/Edit/Hapus/Batal/Simpan, Rekap Ujian | Akses tautan ujian pada tanggal ujian |
| Nilai | Tambah/Edit/Hapus/Batal/Simpan, Unduh PDF | Tambah/Edit/Hapus/Batal/Simpan, Unduh PDF | Lihat nilai seluruh murid sekelas |
| Pengumuman | Tambah/Edit/Hapus/Batal/Simpan | Tambah/Edit/Hapus/Batal/Simpan | Lihat dan buka tautan pengumuman |
| Identitas Aplikasi | Tambah/Edit/Hapus/Batal/Simpan | Tambah/Edit/Hapus/Batal/Simpan | Lihat saja |
| Kontrol Pengguna | Penuh (tambah, edit, hapus, simpan username dan password) | Tidak ada | Tidak ada |

## 4. Arsitektur Data & Integrasi Google Workspace

### 4.1 Google Sheets sebagai database

| Sheet | Isi utama |
|---|---|
| `Pengguna` | Username, hash password, peran, status, ID murid (jika peran murid) |
| `ProfilKelas` | Nama guru kelas, NIP, kesepakatan kelas, ID foto bersama |
| `Murid` | Nama, NISN, TTL, JK, status (Aktif / Tidak Aktif / Mutasi) |
| `Materi` | Mata pelajaran, judul, deskripsi, URL (opsional) |
| `Tugas` | Mata pelajaran, judul, deskripsi, URL (opsional), deadline |
| `StatusTugas` | ID tugas, ID murid, nilai, tanggal input |
| `UjianOnline` | Mata pelajaran, judul, URL (opsional), tanggal ujian |
| `Nilai` | ID ujian, ID murid, nilai (0–100), tanggal input |
| `Pengumuman` | Kategori, judul, deskripsi, URL (opsional), tanggal |
| `Identitas` | Nama sekolah, nama kelas, semester, tahun ajaran, ID logo |

### 4.2 Google Drive

- **Logo sekolah** dan **foto bersama guru dan murid** disimpan di folder Drive khusus aplikasi. Sheet hanya menyimpan ID berkas.
- **Rekap Tugas, Rekap Ujian, dan Rekap Nilai** dibuat sebagai berkas PDF di folder Drive, lalu diunduh oleh pengguna yang berwenang.

### 4.3 Daftar mata pelajaran (tetap)

Pendidikan Agama Islam dan Budi Pekerti; Pendidikan Pancasila; Bahasa Indonesia; Matematika; Ilmu Pengetahuan Alam dan Sosial; Pendidikan Jasmani Olahraga dan Kesehatan; Seni Rupa; Bahasa Inggris; Koding dan Kecerdasan Artifisial; Bahasa Jawa; Baca Tulis Al Quran.

## 5. Persyaratan Fungsional (User Stories & Acceptance Criteria)

### 5.1 Login & Kontrol Pengguna
- **US-01:** Sebagai pengguna, saya bisa login dengan username dan password.
  - AC: Login gagal menampilkan pesan yang jelas tanpa menyebut mana yang salah.
  - AC: Setelah login, menu sesuai peran terlihat.
- **US-02:** Sebagai admin, saya bisa menambah, mengubah, dan menghapus akun pengguna, serta mengganti username dan password.
  - AC: Password tersimpan dalam bentuk terenkripsi (hash), bukan teks biasa.

### 5.2 Profil Kelas
- **US-03:** Sebagai admin atau guru, saya bisa mengubah nama guru kelas, NIP, kesepakatan kelas, dan foto bersama.
  - AC: Tombol Edit, Hapus, Batal, dan Simpan tersedia dan berfungsi.

### 5.3 Murid
- **US-04:** Sebagai admin atau guru, saya bisa menambah, mengubah, dan menghapus data murid (nama, NISN, TTL, JK, status).
  - AC: Satu murid bisa dihapus, atau semua murid dihapus sekaligus dengan konfirmasi.
- **US-05:** Sebagai admin atau guru, saya bisa mengimpor dan mengekspor data murid dalam format Excel.
  - AC: Impor menolak baris dengan NISN ganda dan menampilkan daftar baris yang gagal.
- **US-06:** Sebagai murid, saya bisa melihat data pribadi murid sekelas di menu Pantau Riwayat.

### 5.4 Materi
- **US-07:** Sebagai admin atau guru, saya bisa menambah materi dengan memilih mata pelajaran, judul, deskripsi, dan URL (opsional).
- **US-08:** Sebagai murid, saya bisa membuka tautan materi dari aplikasi.

### 5.5 Tugas
- **US-09:** Sebagai admin atau guru, saya bisa menambah tugas dengan mata pelajaran, judul, deskripsi, URL (opsional), dan deadline.
- **US-10:** Sebagai murid, saya bisa membuka tautan tugas hanya sebelum deadline.
  - AC: Setelah deadline, tautan tidak bisa dibuka dan muncul keterangan "Tenggat waktu sudah lewat".
- **US-11:** Sebagai admin atau guru, saya bisa melihat Rekap Tugas: siapa saja yang sudah dan belum menyelesaikan tugas.
  - AC: Status "sudah" ditentukan dari nilai tugas yang sudah dimasukkan guru (lihat 5.7).

### 5.6 Ujian Online
- **US-12:** Sebagai admin atau guru, saya bisa menambah ujian dengan mata pelajaran, judul, URL (opsional), dan tanggal ujian.
- **US-13:** Sebagai murid, saya bisa membuka tautan ujian hanya pada tanggal ujian yang ditentukan.
  - AC: Pengecekan tanggal dilakukan di server, bukan hanya di tampilan.
- **US-14:** Sebagai admin atau guru, saya bisa melihat Rekap Ujian: siapa saja yang sudah dan belum mengikuti ujian.

### 5.7 Nilai
- **US-15:** Sebagai admin atau guru, saya bisa memasukkan nilai (0–100) untuk setiap murid pada setiap ujian atau tugas.
  - AC: Nama murid dipilih dari daftar murid yang sudah terdaftar.
  - AC: Nilai di luar 0–100 ditolak.
- **US-16:** Sebagai murid, saya bisa melihat nilai seluruh murid sekelas sebagai pemicu motivasi belajar.
- **US-17:** Sebagai admin atau guru, saya bisa mengunduh Rekap Nilai dalam format PDF, per murid atau klasikal, dari semua ujian yang diikuti.

### 5.8 Pengumuman
- **US-18:** Sebagai admin atau guru, saya bisa menambah pengumuman dengan kategori (Penting, Info, Kegiatan, Lainnya), judul, deskripsi, dan URL (opsional).
- **US-19:** Sebagai murid, saya bisa melihat dan membuka pengumuman.

### 5.9 Identitas Aplikasi
- **US-20:** Sebagai admin atau guru, saya bisa mengunggah logo sekolah (dengan tampilan thumbnail) dan mengubah nama sekolah, nama kelas, semester, dan tahun ajaran.
- **US-21:** Sebagai murid, saya hanya bisa melihat identitas aplikasi.

## 6. Persyaratan Non-Fungsional & Keterbatasan GAS

| Aspek | Ketentuan |
|---|---|
| Responsif | Tampil baik di layar komputer, HP, dan tablet |
| Kecepatan | Halaman utama tampil cepat; data dibaca dari cache bila memungkinkan |
| Keamanan | Hanya pemilik akun yang bisa membuka aplikasi; password di-hash; rahasia disimpan di Script Properties |
| Kuota GAS | Pemakaian ±30 murid dan beberapa guru/admin berada jauh di bawah batas kuota harian GAS |
| Ukuran data | Sheet cukup untuk satu kelas dalam beberapa tahun ajaran |
| Keterbatasan | Ujian dilakukan di luar aplikasi melalui tautan; nilai dimasukkan manual oleh guru |
| Ketersediaan | Mengikuti ketersediaan layanan Google Workspace |

**Keputusan desain (ditetapkan pemilik aplikasi):**
1. **Password default murid = NISN.** NISN dipakai sebagai kunci pembeda bila ada dua murid dengan nama lengkap yang ejaannya sama (username = nama lengkap huruf kapital). Karena itu pasangan username + NISN harus unik, dan impor Excel menolak NISN ganda.
2. **Murid melihat nilai semua teman sekelas.** Ini disengaja untuk memotivasi murid agar lebih giat belajar, sehingga tidak ada pembatasan tampilan nilai antarmurid.

## 7. Spesifikasi Antarmuka (Frontend) & Alur Kerja

### 7.1 Gaya visual

- **Gaya:** sederhana, bersih, modern, dan formal; tenang dan nyaman dilihat untuk guru, anak usia 10–11 tahun, dan orang tua.
- **Tata letak:** kartu (card-based), ruang kosong yang lega, sudut membulat, bayangan halus berwarna hijau.
- **Warna utama:** Forest Green `#2E7D5B`, Deep Pine `#134E3A` (sidebar dan header), Fresh Teal-Mint `#34B58C` (aksen), Soft Mint White `#F4FAF6` (latar), Pale Sage `#D7E8DE` (garis batas), teks utama `#16302A`, teks pendukung `#5B7469`.
- **Gradien:** hanya pada permukaan besar (sidebar, latar login, banner, tombol utama).
- **Font:** Plus Jakarta Sans untuk judul; Inter untuk isi, tabel, label, tombol, formulir, dan keterangan. Tidak memakai font serif atau dekoratif.
- **Ukuran huruf:** H1 28px/700, H2 22px/600, H3 18px/600, isi 15–16px/400, tabel 14px/400, label 13–14px/500, keterangan 12–13px/400.
- **Ikon:** garis membulat, tebal 1,75px (gaya Lucide).
- **Sudut:** 16px untuk kartu; 10px untuk tombol dan kolom isian.
- **Jarak:** kelipatan 8px.

### 7.2 Alur kerja

1. Pengguna membuka aplikasi, lalu login.
2. Menu tampil sesuai peran (lihat matriks hak akses).
3. Guru atau admin menambah data (materi, tugas, ujian, nilai, pengumuman).
4. Murid membuka menu dan mengakses tautan yang berlaku pada tanggal yang ditentukan.
5. Guru atau admin memasukkan nilai, lalu melihat Rekap atau mengunduh PDF.

### 7.3 Pola komunikasi

- Tampilan dan logika berjalan di browser (frontend). Data dibaca dan ditulis lewat GAS sebagai backend.
- Tombol Edit, Hapus, Batal, dan Simpan muncul di setiap formulir data.

## 8. Rencana Deployment & Pengujian

### 8.1 Deployment
1. Membuat proyek Google Apps Script dan menghubungkannya dengan spreadsheet database.
2. Membuat folder Drive untuk logo, foto, dan rekap PDF.
3. Mengatur Script Properties untuk ID spreadsheet, ID folder, dan kunci rahasia.
4. Membuat akun default (admin, guru, dan murid) dan mengisi data kelas awal.
5. Men-deploy sebagai aplikasi web dan membagikan tautan hanya kepada pengguna yang berwenang.

### 8.2 Pengujian
| Jenis | Yang diuji |
|---|---|
| Login | Akun tiap peran; login gagal; akses menu sesuai peran |
| Hak akses | Murid tidak bisa menambah atau mengubah data; guru tidak bisa mengelola pengguna |
| Waktu akses | Tautan tugas tertutup setelah deadline; tautan ujian hanya terbuka pada tanggal ujian |
| Impor/ekspor | Impor Excel dengan data benar, data ganda, dan data kosong |
| Nilai | Nilai 0–100 diterima; nilai di luar rentang ditolak |
| Rekap | PDF Rekap Tugas, Rekap Ujian, dan Rekap Nilai sesuai data |
| Responsif | Tampilan di komputer, HP, dan tablet |

---

## 9. Tahapan Khusus: Penentuan Visual UI/UX

Gaya visual sudah ditentukan dari referensi yang diunggah (lihat 7.1). Jika ingin menghasilkan rancangan visual baru:

1. **Unggah Referensi:** Unggah referensi gambaran aplikasi, skema warna, atau karakteristik UI/UX yang diinginkan.
2. **Jika Belum Ada Gambaran:**
   - **COPY** seluruh teks dokumen PRD FINAL ini.
   - Buka **Google Stitch**, lalu **PASTE** hasil PRD tadi ke dalamnya.
   - Cek dan unduh hasil visualisasi UI/UX yang dibuat Google Stitch.
   - Unggah kembali file gambar hasil UI/UX tersebut untuk dibedah dan diterapkan model desainnya.
