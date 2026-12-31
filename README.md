# FlipPlay

FlipPlay adalah web untuk mencatat tontonan Asia. Isinya dibagi menjadi empat dunia: anime, donghua, C-drama, dan K-drama. Pengunjung membuat rak dan menandai sudah menonton sampai episode berapa. Admin mengelola judul, studio, dan sampulnya.

Proyek ini dibuat untuk Demo Modul 6 Praktikum Pemrograman Web. Backend REST API dari Modul 5 disambungkan ke frontend.

| Bagian | Yang dipakai |
|---|---|
| Backend (`flipplay-api`) | PHP 8.2+, Laravel 12, MySQL, JWT |
| Frontend (`src`) | HTML, CSS, dan JavaScript murni |
| Data tambahan | AniList (anime, donghua) dan TVMaze (drama), butuh internet |

## Instalasi

Siapkan Git, PHP 8.2 atau lebih baru, Composer, dan MySQL. Laragon sudah memuat PHP, Composer, dan MySQL.

1. Ambil proyeknya, lalu masuk ke folder backend.

   ```bash
   git clone https://github.com/Ata-277/flipplay.git
   cd flipplay/flipplay-api
   ```

2. Nyalakan MySQL, lalu buat database kosong bernama `flipplay` lewat HeidiSQL atau phpMyAdmin.

3. Pasang dependensi dan buat file konfigurasi.

   ```bash
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan jwt:secret --force
   ```

4. Cek konfigurasinya (lihat bagian berikut), lalu isi database.

   ```bash
   php artisan migrate --seed
   php artisan storage:link
   ```

## Konfigurasi

| Yang diatur | Tempatnya | Nilai bawaan |
|---|---|---|
| Database | `flipplay-api/.env`: `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | `flipplay`, `root`, kosong (cocok untuk Laragon) |
| Masa berlaku token | `flipplay-api/.env`: `JWT_TTL` | 30 menit |
| Alamat API untuk frontend | `src/assets/config.js`: `API_BASE_URL` | `http://127.0.0.1:8000/api` |
| Alamat frontend yang diizinkan | `flipplay-api/config/cors.php` | port 5501 |

## Menjalankan

MySQL harus nyala. Buka dua terminal.

Terminal 1, backend, dari folder `flipplay/flipplay-api`:

```bash
php artisan serve
```

Terminal 2, frontend, dari folder `flipplay`:

```bash
php -S 127.0.0.1:5501
```

Buka `http://127.0.0.1:5501/src/index.html`.

### Akun demo

Semua passwordnya `password`.

| Role | Email |
|---|---|
| Pengunjung (`user`) | `alif@flipplay.test`, `nisa@flipplay.test` |
| Admin (`creator`) | `creator@flipplay.test` |

## Fitur dan cara memakainya

### Tanpa login

| Fitur | Cara memakai |
|---|---|
| Pilih dunia | Di halaman awal, klik salah satu dari empat dunia. Untuk pindah, buka pilihan dunia di menu atas. |
| Judul terbaru | Di halaman awal, gulir ke **Baru di FlipPlay**. Datanya dari API Laravel. |
| Karakter atau Pemain | Buka menu **Karakter** (anime, donghua) atau **Pemain** (drama), lalu ketik di kotak pencarian. |
| Jadwal tayang | Buka menu **Jadwal**, lalu pilih harinya. |
| Rekomendasi | Buka menu **Rekomendasi**, lalu ketik judul yang baru selesai ditonton. |
| Cari judul | Buka menu **Cari**, ketik judulnya, atau pilih suasananya. |
| Katalog gambar | Di dunia Donghua atau K-drama, buka menu **Cari**, lalu pilih unsur seperti Naga atau Payung. Klik gambarnya untuk melihat ukuran besar. |
| Folder tema | Di dunia Donghua atau K-drama, buka menu **Koleksi**, gulir ke **Folder tema**, lalu klik foldernya. |
| Mode gelap | Klik ikon bulan di menu atas. |

### Akun

| Fitur | Cara memakai |
|---|---|
| Daftar | Klik **Masuk**, lalu **Daftar**. Isi nama, email, dan password minimal 15 karakter. |
| Masuk | Isi email dan password. Centang **Tetap masuk walau tab ditutup** kalau tidak mau login ulang. |
| Keluar | Klik **Keluar** di menu. Token dihapus di browser dan tidak berlaku lagi di server. |

### Pengunjung (setelah login)

Semua ada di menu **Koleksi**.

| Fitur | Cara memakai |
|---|---|
| Menambah ke rak | Klik **Tambah ke rak** pada judulnya. |
| Mencatat episode | Di rak, geser batangnya ke episode terakhir yang ditonton, atau klik **+1 episode**. |
| Mengeluarkan dari rak | Klik **Hapus** pada judul di rak. |

### Admin (role `creator`)

Masuk memakai akun admin. Halaman Admin langsung terbuka.

| Fitur | Cara memakai |
|---|---|
| Ringkasan | Buka menu **Ringkasan** untuk melihat angka dan judul yang paling banyak disimpan. |
| Menambah judul | Buka menu **Judul**, klik **Tambah judul**, isi formulirnya, lalu **Simpan**. |
| Mengunggah sampul | Di formulir judul, pilih gambar JPG, PNG, atau WebP di bagian **Sampul**. Maksimal 2 MB. |
| Mengubah judul | Klik **Ubah** di baris judulnya, ganti isinya, lalu **Simpan**. |
| Menghapus judul | Klik **Hapus**, lalu **Hapus judul**. Klik **Urungkan** kalau salah hapus. |
| Mengelola studio | Buka menu **Studio** untuk menambah, mengubah, atau menghapus studio. |
| Melihat pengguna | Buka menu **Pengguna**. |

### Keamanan dan penanganan error

- Halaman Koleksi dan Admin meminta login. Admin hanya bisa dibuka oleh role `creator`.
- Saat token habis atau tidak valid, pengguna kembali ke halaman login.
- Login dibatasi 5 kali gagal dalam 1 menit.
- Pesan error validasi muncul di bawah isian yang salah.

## Dokumentasi lengkap

[README backend](flipplay-api/README.md) memuat langkah demo per kriteria, dokumentasi semua endpoint, cara memakai Postman, tes otomatis, dan cara mengatasi masalah.
