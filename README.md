# Microsite Bio-Link — Studi Kasus: Content Creator

Proyek akhir pelatihan berupa sistem Microsite (Bio-Link) dengan Dashboard Admin, Manajemen CRUD tautan, dan Dashboard Analitik. Halaman publik dikustomisasi penuh mengikuti studi kasus **Content Creator (Tech & Gaming)**.

## Identitas Pengumpul
- **Nama Lengkap:** _(isi nama lengkap Anda)_
- **NIM:** _(isi NIM Anda)_
- **Kelompok:** _(isi nomor/nama kelompok Anda)_

## Studi Kasus yang Dipilih
**Microsite Content Creator** — profil publik seorang content creator tech & gaming bernama *Dhika Pratama*, lengkap dengan:
- Foto profil, nama akun, dan bio singkat khas creator.
- Statistik ringkas (subscriber, jumlah video, rating brand).
- Tautan menuju channel YouTube terbaru, Instagram, TikTok.
- Tautan donasi (Saweria).
- Tautan Rate Card / Media Kit untuk keperluan endorsement.
- Tautan komunitas Discord dan Merch Store.
- Modal "Kolaborasi & Rate Card" berisi kontak kerja sama brand.

## Tangkapan Layar Halaman Publik

![Tampilan Halaman Publik Microsite Content Creator](docs/screenshot-public.png)

## Kustomisasi yang Dilakukan
1. **Desain & UI** — Mengikuti gaya *neo-brutalism* pada contoh microsite di soal (border hitam tebal, hard drop-shadow offset, kartu rounded-3xl), namun palet warna diganti dari biru menjadi kombinasi **pink–oranye–violet** yang lebih cocok untuk persona content creator, lengkap dengan background grid pattern warna pink muda.
2. **Identitas** — Foto profil, nama akun (`@dhikapratama`), bio, dan statistik disesuaikan dengan persona content creator.
3. **Ikon Otomatis** — Setiap tautan otomatis mendapat ikon & warna berbeda berdasarkan kata kunci judul (YouTube, Instagram, TikTok, Saweria, Rate Card, Discord, Merch, dll), tanpa mengubah struktur database.
4. **Modal Kolaborasi** — Menggantikan modal "Contact Details" bawaan menjadi modal "Kolaborasi & Rate Card" yang relevan untuk keperluan endorsement brand.
5. **Data Dinamis** — Seluruh tautan tetap ditarik dari tabel `links` di database (lihat `database/seeders/DatabaseSeeder.php` untuk data contoh), sepenuhnya bisa dikelola lewat Dashboard Admin (CRUD).
6. **Dashboard Admin & Halaman Login** — Skema warna disamakan dengan halaman publik: navbar admin bergradasi pink–fuchsia–rose, kartu statistik & tombol aksi memakai aksen pink, background grid halaman login diganti pink, chart pada Dashboard Analitik memakai palet pink-oranye-violet. Struktur & fungsi (CRUD, auth, chart) tidak diubah — hanya kelas warna Tailwind-nya.

## Fungsionalitas Sistem yang Tetap Berjalan
- ✅ Tautan pada halaman publik bersumber dari database (`Link` model), diinput melalui Dashboard Admin.
- ✅ Setiap klik tautan diarahkan lewat endpoint `GET /go/{link}` (`PublicController@redirect`) yang melakukan `increment('clicks')` sebelum redirect ke URL tujuan, sehingga grafik & angka di Dashboard Analitik ter-update otomatis.
- ✅ Login/Logout Admin (`/login`, `/logout`) tetap berfungsi dengan proteksi middleware `auth` pada seluruh rute `/admin/*`.

## Cara Menjalankan Proyek

```bash
# 1. Install dependency
composer install
npm install

# 2. Salin file environment & generate key
cp .env.example .env
php artisan key:generate

# 3. Sesuaikan koneksi database di .env, lalu migrasi + seeding
php artisan migrate --seed

# 4. Buat symlink storage (untuk gambar tautan yang diunggah lewat admin)
php artisan storage:link

# 5. Build asset frontend
npm run build

# 6. Jalankan server
php artisan serve
```

Akun admin default (dari seeder):
- **Email:** `admin@biolink.com`
- **Password:** `password123`

## Struktur Fungsional Utama
| Fitur | Rute | Keterangan |
|---|---|---|
| Halaman Publik | `GET /` | Menampilkan profil & daftar tautan aktif |
| Tracking Klik | `GET /go/{link}` | Redirect + increment jumlah klik |
| Login Admin | `GET/POST /login` | Autentikasi admin |
| Logout Admin | `POST /logout` | Mengakhiri sesi |
| Dashboard Analitik | `GET /admin/dashboard` | Statistik & grafik klik tautan |
| Kelola Tautan (CRUD) | `GET/POST/PUT/DELETE /admin/links...` | Tambah, ubah, hapus tautan |

## Tech Stack
- Laravel (PHP)
- Blade + Tailwind CSS (CDN)
- Lucide Icons
- SQLite / MySQL

---
Dikembangkan sebagai bagian dari Project Akhir Pelatihan Microsite (Bio-Link).
