# FlipPlay

Web untuk mencatat tontonan Asia, dibagi menjadi empat dunia: anime, donghua, C-drama, dan K-drama. Tiap dunia punya Beranda, Karakter atau Pemain, Jadwal, Rekomendasi, Cari, dan Koleksi yang hanya memuat tipe itu. Pengunjung membuat rak dan menandai sudah sampai episode berapa. Admin mengelola judul, studio, dan sampulnya lewat halaman Admin (disebut Creator Studio di soal demo).

Proyek ini lanjutan Demo Modul 5 (REST API Laravel) yang disambungkan ke frontend pada Modul 6.

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Backend | PHP 8.2 atau lebih baru, Laravel 12, MySQL |
| Autentikasi | JWT (`php-open-source-saver/jwt-auth`), role `user` dan `creator` |
| Frontend | HTML, CSS, dan JavaScript murni, tanpa proses build |
| Data tambahan | TVMaze (drama) dan AniList (anime, donghua), butuh internet |
| Pengujian | PHPUnit dan Postman |

## Struktur folder

```text
modul 1 demo/
├── flipplay-api/                 Backend Laravel
│   ├── app/Http/Controllers/     Logika tiap endpoint
│   ├── app/Http/Middleware/      Cek role dan pemilik akun
│   ├── app/Http/Requests/        Aturan validasi dan pesan error
│   ├── config/cors.php           Alamat frontend yang diizinkan
│   ├── database/                 Migration dan seeder (data awal, akun demo)
│   ├── routes/api.php            Daftar endpoint
│   ├── tests/Feature/            Tes otomatis
│   ├── .env.example              Contoh konfigurasi
│   └── FlipPlay-Modul6.postman_collection.json
└── src/                          Frontend
    ├── assets/config.js          Alamat API (satu-satunya tempat)
    ├── assets/auth.js            Fungsi api(), token, role, login, logout
    ├── assets/dunia.css          Gaya dunia Anime
    ├── assets/kdrama.css, .js    Buku cerita cat air dunia K-drama, gambarnya di assets/kdrama/
    ├── assets/katalog.js         Katalog di Cari dan folder tema di Koleksi (donghua, K-drama)
    ├── assets/cermin.css, .js    Pantulan air di bawah pembuka, untuk C-drama dan donghua
    ├── assets/poster.css, .js    Pembuka semua halaman: warna, judul raksasa, dan tokohnya, gambarnya di assets/poster/
    ├── assets/cerita.css, .js    Lukisan di belakang isi halaman K-drama, C-drama, dan donghua
    ├── assets/donghua.css, .js   Warna, isi, dan katalog donghua, gambarnya di assets/donghua/
    ├── index.html                Halaman pilih dunia dan judul terbaru dari API
    ├── anime.html                Beranda dunia Anime
    ├── beranda.html              Beranda dunia Donghua, C-drama, dan K-drama
    ├── dunia.html                Karakter atau pemain
    ├── galeri.html               Jadwal tayang
    ├── jurnal.html               Rekomendasi
    ├── vibegrid.html             Cari
    ├── login.html, register.html
    ├── koleksi.html              Library dan rak pengunjung, disaring per dunia
    └── admin.html                Halaman Admin, khusus role creator
```

## Instalasi (sekali saja)

Siapkan PHP 8.2+, Composer, dan MySQL (Laragon sudah memuat semuanya). Nyalakan MySQL, lalu buat database kosong bernama `flipplay` lewat HeidiSQL atau phpMyAdmin.

Jalankan di folder `flipplay-api`:

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret --force
php artisan migrate --seed
php artisan storage:link
```

Sebelum `migrate`, sesuaikan `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env`. Nilai bawaannya sudah cocok untuk Laragon (user `root` tanpa password).

`storage:link` wajib supaya sampul yang diunggah bisa dibuka lewat URL.

## Menjalankan

Butuh dua terminal, dan MySQL harus nyala.

**Terminal 1, backend** (di folder `flipplay-api`):

```bash
php artisan serve
```

API berjalan di `http://127.0.0.1:8000/api`.

**Terminal 2, frontend** (di folder yang memuat `src`):

```bash
php -S 127.0.0.1:5501
```

Buka `http://127.0.0.1:5501/src/index.html`.

Bisa juga memakai Live Server di VS Code, asalkan portnya 5501. Alamat lain ditolak CORS sampai ditambahkan ke `allowed_origins` di `config/cors.php`.

## Akun demo

Dibuat oleh seeder. Semua passwordnya `password`.

| Role | Email | Bisa apa |
|---|---|---|
| user (Pengunjung) | `alif@flipplay.test` | Punya rak berisi beberapa judul |
| user (Pengunjung) | `nisa@flipplay.test` | Punya rak berisi beberapa judul |
| creator (Admin) | `creator@flipplay.test` | Mengelola judul, studio, dan melihat pengguna |

Akun baru dari halaman Daftar selalu menjadi `user`. Akun `creator` hanya bisa dibuat lewat seeder.

## Langkah demo

Urut dari atas ke bawah. Tiap bagian memakai hasil bagian sebelumnya.

### Persiapan

1. Nyalakan MySQL, backend, dan frontend (lihat [Menjalankan](#menjalankan)).
2. Buka `http://127.0.0.1:5501/src/index.html` di Chrome atau Brave.
3. Tekan **F12**, buka tab **Network**.
4. Centang **Preserve log** (di Brave namanya **Keep log**), lalu klik filter **Fetch/XHR**.
5. Pastikan pilihan kecepatannya **No throttling**.

Yang perlu diingat:

- F12 harus sudah terbuka sebelum halaman dibuka. Kalau daftar Network kosong, refresh halamannya.
- Abaikan baris bertipe `preflight`. Itu pengecekan otomatis dari browser.
- Tombol 🚫 di Network mengosongkan daftar, supaya baris baru gampang dicari.
- Token berlaku 30 menit. Kalau tiba-tiba kembali ke halaman login, masuk lagi.

### 1. Autentikasi

**1.1 Daftar dan masuk**

1. Buka `http://127.0.0.1:5501/src/register.html`
2. Isi nama, email yang belum pernah dipakai, dan password minimal 15 karakter. Tekan **Daftar**.
3. Tunjukkan: baris `register`, status **201**. Halaman pindah ke login.
4. Masuk memakai akun tadi.
5. Tunjukkan: baris `login`, status **200**. Halaman pindah ke Koleksi.

**1.2 Token dan role tersimpan**

1. Di F12, buka tab **Application** (kalau tidak terlihat, klik **>>**).
2. Buka **Session storage**, lalu klik `http://127.0.0.1:5501`.
3. Tunjukkan: `flipplay_token` (berawalan `eyJ`) dan `flipplay_role` (isinya `user`).

Kalau "Tetap masuk walau tab ditutup" dicentang saat login, keduanya ada di **Local storage**.

**1.3 Token dikirim ke protected route**

1. Kembali ke tab **Network**, klik 🚫.
2. Di halaman Koleksi (dunia terakhir yang kamu buka, awalnya Anime), tekan **Tambah ke rak** pada salah satu judul.
3. Klik baris `collection` yang statusnya **201**.
4. Buka **Headers**, gulir ke **Request Headers**.
5. Tunjukkan: `Authorization: Bearer eyJ...`

**1.4 Keluar**

1. Klik **Keluar** di menu.
2. Tunjukkan di Network: baris `logout`, status **200**.
3. Tunjukkan di Application: `flipplay_token` dan `flipplay_role` sudah hilang.

Bukti tambahan bahwa token lama juga mati di server:

1. Masuk lagi, sampai halaman Koleksi terbuka.
2. Buka tab **Console**, tempel kode ini, lalu Enter. Kalau ditolak, ketik `allow pasting` dulu.

   ```js
   const h = { Accept: "application/json", Authorization: "Bearer " + auth.token };
   console.log("Sebelum logout:", (await fetch(API_BASE_URL + "/auth/me", { headers: h })).status);
   await fetch(API_BASE_URL + "/auth/logout", { method: "POST", headers: h });
   console.log("Sesudah logout:", (await fetch(API_BASE_URL + "/auth/me", { headers: h })).status);
   ```

3. Tunjukkan: `Sebelum logout: 200`, lalu `Sesudah logout: 401`.
4. Refresh halaman. Halaman kembali ke login.

### 2. Role dan akses halaman

Creator Studio di web ini bernama menu **Admin**.

**2.1 Menu Admin hanya untuk creator**

1. Masuk sebagai `alif@flipplay.test`, password `password`.
2. Tunjukkan: di menu ada **Koleksi**, tidak ada **Admin**.
3. Klik **Keluar**, lalu masuk sebagai `creator@flipplay.test`, password `password`.
4. Klik **Lihat web**.
5. Tunjukkan: sekarang di menu ada **Admin**.

**2.2 Halaman Admin dibuka tanpa login**

1. Klik **Keluar**.
2. Buka `http://127.0.0.1:5501/src/admin.html`
3. Tunjukkan: pindah ke login dengan pesan "Masuk dulu sebagai admin."

**2.3 Halaman Admin dibuka oleh user**

1. Masuk sebagai `alif@flipplay.test`.
2. Buka lagi `http://127.0.0.1:5501/src/admin.html`
3. Tunjukkan: pindah ke login dengan pesan "Halaman Admin khusus admin. Masuk dengan akun admin."

**2.4 Respons 403**

1. Masih sebagai Alif, buka `http://127.0.0.1:5501/src/koleksi.html`
2. Buka tab **Console**, tempel kode ini, lalu Enter:

   ```js
   const r = await api("/creator-studio/media"); toast(r.body.message, true);
   ```

3. Tunjukkan di halaman: "Akses ditolak. Akunmu tidak punya izin untuk ini." Halamannya tetap bisa dipakai.
4. Tunjukkan di Network: baris `media`, status **403**.

**2.5 Respons 401**

1. Buka **Application**, **Session storage**, `http://127.0.0.1:5501`.
2. Klik dua kali nilai `flipplay_token`, ganti menjadi `abc`, lalu Enter.
3. Refresh halaman.
4. Tunjukkan di Network: baris `me`, status **401**.
5. Tunjukkan di halaman: pindah ke login dengan pesan "Sesi berakhir. Masuk lagi buat lanjut."

### 3. Integrasi data

**3.1 Konten dari API tampil di halaman utama**

1. Buka `http://127.0.0.1:5501/src/index.html`, yaitu halaman pilih dunia, lalu refresh.
2. Tunjukkan di Network: baris `media?sort=latest&per_page=8`, status **200**.
3. Klik baris itu, buka tab **Preview**, lalu buka bagian `data`. Baris `media?type=...` di dekatnya dipakai untuk menghitung jumlah judul di tiap dunia.
4. Gulir halaman ke **Baru di FlipPlay**.
5. Tunjukkan: judul di Preview sama dengan judul di halaman.

**3.2 Creator menambah judul**

1. Masuk sebagai `creator@flipplay.test`. Halaman Admin langsung terbuka.
2. Klik menu **Judul**, lalu **Tambah judul**.
3. Isi seperti ini:

   | Isian | Nilai |
   |---|---|
   | Judul | Haikyu!! |
   | Tipe | Anime |
   | Genre | Olahraga |
   | Suasana | Seru |
   | Jumlah episode | 24 |

4. Klik 🚫 di Network, lalu tekan **Simpan**.
5. Tunjukkan di Network: baris `media`, status **201**.
6. Tunjukkan di halaman: judulnya ada di baris pertama tabel.
7. Klik **Lihat web**, gulir ke **Baru di FlipPlay**. Tunjukkan: Haikyu!! paling depan.

Kalau muncul "Judul ini sudah ada di FlipPlay.", pakai judul lain.

**3.3 Creator mengubah judul**

1. Klik menu **Admin**, lalu **Judul**.
2. Di baris Haikyu!!, klik **Ubah**.
3. Ganti jumlah episode menjadi `25`, tekan **Simpan**.
4. Tunjukkan di Network: baris yang namanya angka, status **200**. Angka itu ID judulnya.
5. Tunjukkan di halaman: episode di tabel menjadi **25**.

Hapus judul ada di [Penutup](#penutup-hapus-judul-contoh), karena Haikyu!! masih dipakai di bagian 4.

### 4. File upload

Siapkan satu gambar JPG, PNG, atau WebP yang ukurannya di bawah 2 MB.

**4.1 Form memakai FormData**

1. Di Admin, menu **Judul**, klik **Ubah** pada Haikyu!!.
2. Di bagian **Sampul**, klik **Choose file**, pilih gambarnya. Pratinjau langsung berganti.
3. Klik 🚫 di Network, lalu tekan **Simpan**.
4. Klik baris yang namanya angka, status **200**.
5. Tunjukkan di **Headers**, bagian Request Headers: `Content-Type: multipart/form-data; boundary=...`
6. Tunjukkan di **Payload**: ada `cover: (binary)`.

**4.2 Gambar tampil lewat URL dari API**

1. Masih di baris yang sama, buka tab **Preview**, lalu buka bagian `data`.
2. Tunjukkan: `cover_url` berisi `http://127.0.0.1:8000/storage/covers/...`
3. Di halaman, klik **Ubah** lagi pada Haikyu!!, lalu klik **Lihat sampul yang terpasang**.
4. Tunjukkan: gambarnya terbuka di tab baru, dan alamatnya sama dengan `cover_url`.
5. Kembali ke tab Admin, klik **Batal**, lalu **Lihat web**.
6. Tunjukkan: di **Baru di FlipPlay**, sampul Haikyu!! memakai gambar tadi.

### 5. Loading dan error

**5.1 Loading saat mengambil data**

1. Di Network, ganti **No throttling** menjadi **3G**.
2. Buka `http://127.0.0.1:5501/src/koleksi.html`
3. Tunjukkan: tulisan "Memuat judul..." dan kotak abu-abu, lalu berganti menjadi daftar judul.

**5.2 Tombol nonaktif selama mengirim data**

1. Masih memakai **3G**, klik **Keluar**.
2. Di halaman login, masuk sebagai `creator@flipplay.test`.
3. Tunjukkan: tombolnya menjadi "Sedang masuk..." dan tidak bisa ditekan lagi.
4. Kembalikan **3G** menjadi **No throttling**.

**5.3 Error validasi per isian**

1. Di Admin, menu **Judul**, klik **Tambah judul**.
2. Biarkan kosong, tekan **Simpan**.
3. Tunjukkan di Network: baris `media`, status **422**.
4. Tunjukkan di halaman, di bawah isiannya masing-masing: "Judul wajib diisi.", "Genre wajib diisi.", dan "Jumlah episode wajib diisi."
5. Klik **Batal**.

**5.4 Error umum**

1. Klik **Keluar**, lalu masuk dengan password yang salah.
2. Tunjukkan: "Email atau password tidak cocok. Cek lagi keduanya."
3. Matikan backend dengan **Ctrl+C** di terminal `php artisan serve`, lalu tekan **Masuk** lagi.
4. Tunjukkan: "Server FlipPlay tidak menjawab. Coba beberapa menit lagi." Halamannya tidak crash.
5. Nyalakan lagi dengan `php artisan serve`.

**5.5 Token kedaluwarsa atau tidak valid**

Caranya sama dengan bagian 2.5: masuk, ganti `flipplay_token` menjadi `abc`, lalu refresh. Halaman kembali ke login dengan pesan "Sesi berakhir. Masuk lagi buat lanjut." Token yang sudah lewat 30 menit diperlakukan sama.

### Penutup: hapus judul contoh

1. Masuk sebagai `creator@flipplay.test`, buka menu **Judul**.
2. Di baris Haikyu!!, klik **Hapus**, lalu **Hapus judul**.
3. Tunjukkan di Network: baris yang namanya angka, method **DELETE**, status **200**.
4. Tunjukkan di halaman: barisnya hilang, dan ada tombol **Urungkan** untuk mengembalikannya.

Setelah dihapus, langkah demo bisa diulang dari awal dengan judul yang sama.

### Kalau ditanya soal keamanan

| Yang dipasang | Penjelasan |
|---|---|
| Password minimal 15 karakter | Mengikuti NIST SP 800-63B Rev. 4 untuk login yang hanya memakai password |
| Batas login | 5 kali gagal dalam 1 menit, lalu dibalas **429** |
| Role diputuskan server | Yang mendaftar lewat web selalu menjadi `user`. Role di browser hanya untuk menampilkan menu |
| Token dicek ulang | Halaman memanggil `/auth/me`. Kalau dibalas 401, token dihapus dan pengguna kembali ke login |
| Isian password | Boleh ditempel, ada tombol **Lihat**, dan pesan error muncul di bawah isiannya |

## Konfigurasi

| Yang diatur | Tempatnya |
|---|---|
| Alamat API untuk frontend | `src/assets/config.js`, konstanta `API_BASE_URL` |
| Database, masa berlaku token | `flipplay-api/.env` (contoh: `.env.example`) |
| Alamat frontend yang diizinkan | `flipplay-api/config/cors.php` |

Semua request frontend ke API lewat satu fungsi, `api()` di `src/assets/auth.js`. Fungsi itu memakai `API_BASE_URL`, melampirkan token, dan menangani 401.

## Dokumentasi endpoint

Alamat dasar: `http://127.0.0.1:8000/api`

Kolom **Auth** berisi "Ya" berarti wajib mengirim header `Authorization: Bearer <token>`. Kolom **Role** berisi "pemilik" berarti `{id}` harus akun yang sedang login.

### Autentikasi

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/auth/register` | Tidak | - | Mendaftarkan akun baru, role selalu `user` |
| POST | `/auth/login` | Tidak | - | Login, mengembalikan token JWT dan data pengguna |
| GET | `/auth/me` | Ya | semua | Menampilkan pengguna yang sedang login |
| POST | `/auth/logout` | Ya | semua | Mengakhiri sesi, token tidak bisa dipakai lagi |

### Judul dan studio (publik)

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/media` | Tidak | - | Daftar judul, bisa dicari, disaring, dan dibagi per halaman |
| GET | `/media/counts` | Tidak | - | Jumlah judul tiap tipe |
| GET | `/media/{id}` | Tidak | - | Detail satu judul beserta studio dan jumlah penyimpannya |
| GET | `/studios` | Tidak | - | Daftar studio beserta jumlah judulnya. `?type=anime`: hanya studio yang punya judul tipe itu |
| GET | `/studios/{id}/media` | Tidak | - | Semua judul milik satu studio |

Parameter `GET /media`:

| Parameter | Isi |
|---|---|
| `search` | Potongan judul |
| `type` | `anime`, `donghua`, `c_drama`, `k_drama` |
| `aura` | `energy`, `melancholy`, `binge`, `isekai` |
| `sort` | `latest` untuk yang terbaru. Tanpa ini, urut dari rating tertinggi |
| `per_page`, `page` | Jumlah per halaman (bawaan 10, maksimal 50) dan nomor halaman |

### Rak pengunjung

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/users/{id}` | Ya | pemilik | Data akun beserta isi raknya |
| GET | `/users/{id}/collection` | Ya | pemilik | Isi rak. Bisa disaring dengan `?status=plan`, `watching`, atau `completed` |
| POST | `/users/{id}/collection` | Ya | pemilik | Menambah judul ke rak. Isi: `media_id`, `progress` (opsional) |
| PATCH | `/users/{id}/collection/{media_id}` | Ya | pemilik | Mengubah episode terakhir yang ditonton. Isi: `progress` |
| DELETE | `/users/{id}/collection/{media_id}` | Ya | pemilik | Mengeluarkan judul dari rak |

### Ulasan (UAP)

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/media/{id}/reviews` | Tidak | - | Semua ulasan satu judul beserta nama penulisnya |
| POST | `/media/{id}/reviews` | Ya | semua | Menulis ulasan. Isi: `content` (10 sampai 500 karakter). Sudah pernah mengulas: 409 |
| PATCH | `/reviews/{id}` | Ya | pemilik ulasan | Mengubah ulasan. Isi: `content` |
| DELETE | `/reviews/{id}` | Ya | pemilik ulasan | Menghapus ulasan |

### Creator Studio (Admin)

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/creator-studio/summary` | Ya | creator | Angka ringkasan dan judul yang paling banyak disimpan |
| GET | `/creator-studio/media` | Ya | creator | Daftar judul, parameternya sama dengan `GET /media` |
| POST | `/creator-studio/media` | Ya | creator | Menambah judul, mendukung upload sampul |
| GET | `/creator-studio/media/{id}` | Ya | creator | Detail satu judul |
| PATCH | `/creator-studio/media/{id}` | Ya | creator | Mengubah judul, kirim kolom yang berubah saja |
| DELETE | `/creator-studio/media/{id}` | Ya | creator | Menghapus judul (soft delete) |
| POST | `/creator-studio/media/{id}/restore` | Ya | creator | Mengembalikan judul yang dihapus, rak pengunjung ikut kembali |
| POST | `/creator-studio/studios` | Ya | creator | Menambah studio. Isi: `name`, `country` |
| PATCH | `/creator-studio/studios/{id}` | Ya | creator | Mengubah studio. Isi: `name`, `country` |
| DELETE | `/creator-studio/studios/{id}` | Ya | creator | Menghapus studio. Judulnya tetap ada, tanpa studio |
| GET | `/users` | Ya | creator | Daftar semua pengguna |

Isi untuk menambah judul:

| Kolom | Wajib | Aturan |
|---|---|---|
| `title` | Ya | Maksimal 150 karakter, tidak boleh sama dengan judul lain |
| `type` | Ya | Salah satu dari empat tipe di atas |
| `genre` | Ya | Maksimal 50 karakter |
| `aura` | Ya | Salah satu dari empat suasana di atas |
| `total` | Ya | Jumlah episode, 1 sampai 5000 |
| `rating` | Tidak | 0 sampai 10 |
| `synopsis` | Tidak | Maksimal 2000 karakter |
| `studio_id` | Tidak | ID studio yang ada |
| `cover` | Tidak | File jpg, jpeg, png, atau webp, maksimal 2 MB |

Kalau menyertakan file, kirim sebagai `multipart/form-data`. Untuk mengganti sampul, kirim `POST` ke `/creator-studio/media/{id}` dengan tambahan `_method=PATCH`, karena PHP tidak membaca file dari request `PATCH`. Alamat sampulnya ada di `data.cover_url` pada respons.

### Contoh respons

Login berhasil (`200`):

```json
{
  "message": "Kamu sudah masuk.",
  "data": {
    "user": { "id": 1, "name": "Alif", "email": "alif@flipplay.test", "role": "user" },
    "token": "eyJ0eXAiOiJKV1Qi...",
    "token_type": "bearer",
    "expires_in": 1800
  }
}
```

Validasi gagal (`422`), pesannya per kolom:

```json
{
  "message": "Judul wajib diisi.",
  "errors": { "title": ["Judul wajib diisi."] }
}
```

### Kode status

| Kode | Artinya |
|---|---|
| 200, 201 | Berhasil, data dibuat |
| 401 | Belum login, token habis, atau email/password salah |
| 403 | Sudah login, tapi rolenya tidak berhak atau bukan pemilik data |
| 404 | Data atau endpoint tidak ada |
| 409 | Judul sudah ada di rak |
| 422 | Isian tidak lolos validasi |
| 429 | 5 kali gagal login dalam 1 menit |

## Postman

1. Buka Postman, pilih **Import**, lalu pilih `FlipPlay-Modul6.postman_collection.json`.
2. Pastikan backend sudah jalan.
3. Jalankan seluruh isi collection dari atas ke bawah lewat **Run collection**. Token tersimpan otomatis setelah request login.

Fitur ulasan (UAP) punya collection sendiri: `FlipPlay-UAP.postman_collection.json`. Cara menjalankannya sama.

Folder 7 (upload sampul) memakai file dari `postman-files`. Kalau proyek dipindah ke komputer lain, pilih ulang filenya di tab **Body**.

Collection menghapus lagi judul dan studio yang dibuatnya. Yang tersisa hanya satu akun baru bernama Budi setiap kali dijalankan, karena API tidak menyediakan hapus akun.

## Tes otomatis

```bash
php artisan test
```

Tes memakai SQLite di memori, jadi database MySQL tidak tersentuh.

## Kalau ada masalah

| Gejala | Penyebab dan cara mengatasinya |
|---|---|
| "Server FlipPlay tidak menjawab" | `php artisan serve` atau MySQL belum nyala |
| Error CORS di console | Frontend dibuka dari alamat selain port 5501. Lihat `config/cors.php` |
| Sampul yang diunggah tidak tampil | Jalankan `php artisan storage:link` |
| "Secret is not set" saat login | Jalankan `php artisan jwt:secret --force` |
| Tiba-tiba kembali ke halaman login | Token sudah lewat 30 menit. Ubah `JWT_TTL` di `.env` kalau perlu |
