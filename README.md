# 🔐 Private Diary App (Authentication & Authorization)

Aplikasi buku harian pribadi (*Private Diary*) berbasis mobile dengan sistem **Authentication**, **Authorization**, dan isolasi data antar pengguna. Dibuat untuk praktikum **Mobile Programming – Pertemuan 10** (Program Studi Teknik Informatika, Universitas Muhammadiyah Sukabumi).

Frontend dibangun menggunakan **React Native + Expo Router (`Stack.Protected`) + Redux Toolkit**, token sesi disimpan di perangkat menggunakan **Expo SecureStore**, backend menggunakan **Node.js + Express.js (v5) + MySQL**, dan seluruh endpoint diuji menggunakan **Postman**.

## 👤 Identitas

| | |
|---|---|
| **Nama** | Rafi Akmal Permana |
| **NIM** | 2430511065 |
| **Kelas** | 5B |
| **Dosen Pengampu** | Prajoko, S.Pd.I., M.Kom. |
| **Mata Kuliah** | Mobile Programming |
| **Pertemuan** | 10 – Authentication & Authorization Diary App |
| **Program Studi** | Teknik Informatika |
| **Universitas** | Universitas Muhammadiyah Sukabumi |

## ✨ Fitur Utama

- **Register & Login** – pendaftaran akun baru dan autentikasi menggunakan email & password
- **Password Hashing** – password diamankan di database menggunakan `bcryptjs` (cost factor 12)
- **JWT Session** – penerbitan token bertanda tangan (`HS256`, masa berlaku 1 jam)
- **Native Secure Storage** – penyimpanan token secara aman di perangkat menggunakan `expo-secure-store` (serta pemulihan sesi otomatis saat aplikasi dibuka kembali)
- **Protected Routes** – pemisahan navigasi `(auth)` dan `(private)` menggunakan `Stack.Protected` di Expo Router
- **Private CRUD & Isolasi Data** – setiap pengguna hanya dapat melihat, menambah, mengubah, dan menghapus catatan diary miliknya sendiri (`WHERE user_id = ?`)

## 🧰 Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React Native, Expo (SDK 53+), Expo Router (`Stack.Protected`) |
| State Management | Redux Toolkit, React-Redux (`createAsyncThunk`) |
| Native Storage | `expo-secure-store`, `@expo/vector-icons` |
| HTTP Client | Fetch API (dengan Bearer Token Header) |
| Backend | Node.js (ES Modules), Express.js (v5) |
| Keamanan | `bcryptjs`, `jsonwebtoken` (JWT) |
| Database | MySQL (`mysql2/promise`) via Laragon |
| Testing API | Postman |

## 🗂️ Struktur Project

```
modul10/
├── diary-api10/
│   ├── src/
│   │   ├── auth.js          # Endpoint register, login, /me & middleware requireAuth
│   │   ├── db.js            # Konfigurasi connection pool MySQL
│   │   ├── diaries.js       # Endpoint CRUD diary terlindungi (isolasi per user_id)
│   │   └── server.js        # Entry point Express 5, CORS, & error handler
│   ├── .env                 # Konfigurasi port, MySQL, & JWT_SECRET
│   ├── .gitignore           # Mengabaikan node_modules/ dan .env
│   ├── package.json
│   └── schema.sql           # Skema database diary_app10 (users & diaries)
│
├── diary-app10/
│   ├── app/
│   │   ├── _layout.tsx      # Root layout, Redux Provider, restore sesi & Stack.Protected
│   │   ├── (auth)/
│   │   │   ├── _layout.tsx  # Stack layout grup autentikasi
│   │   │   ├── login.tsx    # Halaman Login
│   │   │   └── register.tsx # Halaman Daftar Akun
│   │   └── (private)/
│   │       ├── _layout.tsx  # Stack layout grup private
│   │       ├── index.tsx    # Home (daftar diary pribadi & tombol Logout)
│   │       ├── create.tsx   # Tambah diary baru
│   │       ├── detail/
│   │       │   └── [id].tsx # Detail diary + konfirmasi Hapus
│   │       └── edit/
│   │           └── [id].tsx # Edit diary
│   ├── src/
│   │   ├── api.ts           # Helper generic fetch<T>, tipe data, & format tanggal
│   │   ├── session.ts       # Manajemen token (SecureStore native / RAM web)
│   │   ├── authSlice.ts     # Redux slice state autentikasi (ready, token, user)
│   │   ├── diarySlice.ts    # Redux slice + async thunk CRUD & auto-logout 401
│   │   ├── store.ts         # Konfigurasi Redux store & typed hooks
│   │   └── ui.tsx           # Komponen input Password (ikon mata) & StyleSheet
│   └── .env                 # Alamat REST API publik
│
└── README.md
```

## 🔄 Alur Autentikasi & Data

```
1. Login:
   React Native (Email + Password)
     → POST /api/auth/login
     → Express.js → MySQL (cek hash bcryptjs)
     → JWT bertanda tangan (sub: user.id)
     → Simpan ke SecureStore & Redux Store

2. Akses Data Terlindungi:
   React Native (Header: Authorization: Bearer <token>)
     → Middleware requireAuth (verifikasi JWT & ekstrak req.userId)
     → Express.js → MySQL (SELECT/INSERT/UPDATE/DELETE ... WHERE user_id = ?)
     → JSON Response → Redux Store → UI diperbarui
```

## ✅ Prasyarat

- [Node.js](https://nodejs.org/) LTS + npm
- [Laragon](https://laragon.org/) (MySQL Server aktif)
- HeidiSQL / phpMyAdmin / MySQL Workbench
- [Postman](https://www.postman.com/) (untuk testing API & isolasi akun)
- Expo Go (HP, SDK 53+) / Android Emulator / Browser

Cek instalasi:

```bash
node -v
npm -v
```

## 🚀 Cara Menjalankan

### 1. Siapkan Database (Laragon)

1. Buka **Laragon** dan klik **Start All** (pastikan service **MySQL** aktif di port `3306`).
2. Klik tombol **Database** pada Laragon untuk membuka **HeidiSQL** (user `root`, password kosong).
3. Buka dan jalankan seluruh isi file `diary-api10/schema.sql`. Perintah ini akan membuat database `diary_app10` beserta tabel `users` dan `diaries`.

### 2. Jalankan Backend (`diary-api10`)

```bash
cd diary-api10
npm install
```

Generate kunci acak untuk `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Buat file `diary-api10/.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=diary_app10
JWT_SECRET=ISI_DENGAN_HASIL_RANDOM_HEX_DI_ATAS
```

Jalankan server development:

```bash
npm run dev
```

Jika berhasil, terminal menampilkan `Diary API 10 aktif`. Cek kesehatan server di browser:

- `http://localhost:3000/health` → `{"status":"ok"}`

### 3. Jalankan Aplikasi Mobile (`diary-app10`)

Buka terminal baru:

```bash
cd diary-app10
npm install
```

Buat file `diary-app10/.env`:

```env
# Testing di Browser Web (laptop yang sama)
EXPO_PUBLIC_API_URL=http://localhost:3000

# Testing di Android Emulator standar
# EXPO_PUBLIC_API_URL=http://10.0.2.2:3000

# Testing di HP Fisik / Expo Go → gunakan IPv4 laptop (cek dengan `ipconfig`)
# EXPO_PUBLIC_API_URL=http://192.168.1.10:3000
```

> Untuk pengujian di HP fisik, `localhost` **tidak bisa** dipakai. Laptop dan HP harus terhubung ke jaringan Wi-Fi yang sama.

Jalankan Expo:

```bash
npx expo start -c
```

- Tekan `w` → Buka di Web Browser
- Tekan `a` → Buka di Android Emulator
- Scan QR Code → Buka di aplikasi **Expo Go**

> Setiap kali mengubah isi `.env`, hentikan server Expo (`Ctrl+C`) lalu jalankan ulang `npx expo start -c`.

## 📡 Endpoint REST API

Base URL: `http://localhost:3000`

### A. Authentication (`/api/auth`)

| Operasi | Method | Endpoint | Auth | Keterangan |
|---|---|---|---|---|
| Daftar Akun | `POST` | `/api/auth/register` | Public | Simpan user baru dengan `password_hash` |
| Login | `POST` | `/api/auth/login` | Public | Verifikasi password & kembalikan JWT |
| Cek Profil | `GET` | `/api/auth/me` | Bearer Token | Kembalikan profil user aktif tanpa hash |

### B. Protected Diaries (`/api/diaries`)

Seluruh endpoint di bawah ini wajib menyertakan header `Authorization: Bearer <token>`.

| Operasi | Method | Endpoint | Query / Isolasi SQL |
|---|---|---|---|
| Read semua | `GET` | `/api/diaries` | `SELECT ... WHERE user_id = ? ORDER BY id DESC` |
| Read satu | `GET` | `/api/diaries/:id` | `SELECT ... WHERE id = ? AND user_id = ?` |
| Create | `POST` | `/api/diaries` | `INSERT INTO diaries (user_id, ...)` |
| Update | `PUT` | `/api/diaries/:id` | `UPDATE diaries SET ... WHERE id = ? AND user_id = ?` |
| Delete | `DELETE` | `/api/diaries/:id` | `DELETE FROM diaries WHERE id = ? AND user_id = ?` |

### Contoh Request Body

**Register (`POST /api/auth/register`):**
```json
{
  "name": "Budi",
  "email": "budi@example.com",
  "password": "Latihan123!"
}
```

**Create / Update Diary (`POST` / `PUT /api/diaries`):**
```json
{
  "title": "Belajar JWT & Authorization",
  "diary_date": "2026-12-04",
  "body": "Hari ini menerapkan autentikasi JWT dan isolasi data per pengguna.",
  "mood": "🔐"
}
```

### Kode Status HTTP

- `200 OK` → Permintaan berhasil (Login, GET, PUT, DELETE)
- `201 Created` → Akun atau diary baru berhasil dibuat
- `400 Bad Request` → Input tidak valid / format tanggal salah
- `401 Unauthorized` → Token tidak ada, tidak valid, atau sudah kedaluwarsa (`expired`)
- `404 Not Found` → Diary tidak ditemukan atau milik pengguna lain (mencegah kebocoran ID)
- `409 Conflict` → Email sudah terdaftar saat registrasi

## 🗄️ Skema Database (`diary_app10`)

Relasi **One-to-Many**: `users.id (1)` $\rightarrow$ `diaries.user_id (N)`.

### 1. Tabel `users`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `INT`, `AUTO_INCREMENT` | Primary key |
| `name` | `VARCHAR(100)` | Nama pengguna (Wajib) |
| `email` | `VARCHAR(254)` | Email unik (`UNIQUE`, Wajib) |
| `password_hash` | `VARCHAR(255)` | Hash bcrypt 60 karakter (Wajib) |
| `created_at` | `TIMESTAMP` | Waktu pembuatan akun otomatis |

### 2. Tabel `diaries`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `INT`, `AUTO_INCREMENT` | Primary key |
| `user_id` | `INT` | Foreign key ke `users(id)` (Wajib) |
| `title` | `VARCHAR(150)` | Judul catatan (Wajib) |
| `diary_date` | `DATE` | Tanggal catatan `YYYY-MM-DD` (Wajib) |
| `body` | `TEXT` | Isi catatan (Wajib) |
| `mood` | `VARCHAR(20)` | Opsional (emoji/teks mood) |
| `created_at` | `TIMESTAMP` | Waktu pembuatan catatan otomatis |

## 🧪 Checklist Pengujian End-to-End & Isolasi Akun

| No | Skenario Pengujian | Hasil yang Diharapkan | Status / Mekanisme |
|---|---|---|---|
| 1 | Buka aplikasi tanpa sesi | Halaman Login tampil; route `(private)` ditolak | `Stack.Protected` |
| 2 | Register akun baru | Akun tersimpan dengan hash bcrypt, diarahkan ke Login | `201 Created` |
| 3 | Login dengan kredensial salah / benar | Pesan error tampil / masuk ke Home pribadi | `401` / `200 OK` |
| 4 | Tambah, Edit, & Hapus diary | Perubahan tersimpan permanen di MySQL | `POST`, `PUT`, `DELETE` |
| 5 | Tes lintas akun di Postman (Token B akses ID milik A) | Akses ditolak tanpa membocorkan data | `404 Not Found` |
| 6 | Request tanpa header `Authorization` | Permintaan ditolak oleh middleware | `401 Unauthorized` |
| 7 | Logout lalu login dengan akun lain | State dibersihkan, catatan akun sebelumnya tidak muncul | `clearToken()` + `signedOut()` |
| 8 | Restart aplikasi native saat token masih valid | Sesi otomatis dipulihkan dan diary dimuat ulang | `SecureStore` + `/me` |

## 🛠️ Troubleshooting

| Masalah | Solusi |
|---|---|
| `JWT_SECRET belum dikonfigurasi` | Pastikan `JWT_SECRET` di `diary-api10/.env` minimal 32 karakter dan bukan teks default |
| `Access denied` dari MySQL | Periksa `DB_USER` dan `DB_PASSWORD` di `diary-api10/.env` (Laragon default kosong) |
| `401 Unauthorized` saat akses API | Token expired (1 jam) atau salah tempel; login ulang untuk mendapat token baru |
| `404 Not Found` saat akun B akses diary A | Ini adalah perilaku yang **benar** (isolasi kepemilikan data bekerja) |
| `Network request failed` di HP | Ganti `localhost` dengan IPv4 laptop (`ipconfig`), samakan Wi-Fi, cek firewall port 3000 |
| `Unmatched Route` di Expo | Pastikan tidak ada folder `src/app`, hanya gunakan `app/` dengan grup `(auth)` dan `(private)` |
| `Stack.Protected` tidak dikenali | Pastikan project menggunakan Expo SDK 53 atau versi lebih baru |
| Emoji gagal disimpan ke MySQL | Pastikan database dan tabel memakai charset `utf8mb4` dan collation `utf8mb4_unicode_ci` |

## 💡 Pembahasan Konsep Keamanan (Tugas Praktikum)

1. **Authentication vs Authorization**
   - **Authentication** memverifikasi identitas pengguna (*"siapa kamu?"*), yaitu proses mencocokkan email dan password saat login untuk menerbitkan token JWT.
   - **Authorization** menentukan hak akses pengguna yang sudah terautentikasi (*"apa yang boleh kamu lakukan?"*), yaitu membatasi agar pengguna hanya dapat mengakses dan memodifikasi catatan miliknya sendiri.

2. **Hashing vs Enkripsi**
   - **Hashing** (`bcryptjs`) bersifat satu arah (*one-way*). Password diubah menjadi string acak dengan *salt* unik dan tidak dapat dikembalikan ke bentuk teks aslinya; validasi dilakukan dengan mencocokkan hash input terhadap hash di database.
   - **Enkripsi** bersifat dua arah (*two-way*), yaitu data dikodekan menggunakan kunci rahasia dan dapat didekripsi kembali ke bentuk semula.

3. **Mengapa `WHERE user_id = ?` Wajib pada Query SQL?**
   - Pembatasan di tampilan UI aplikasi saja tidak cukup karena endpoint API dapat diakses langsung menggunakan Postman atau cURL. Dengan menyertakan `WHERE user_id = ?` (berdasarkan `req.userId` hasil verifikasi JWT di server), isolasi data dijamin langsung di lapisan database sehingga pengguna lain tidak bisa melihat, mengubah, atau menghapus data meski mengetahui `id` catatan tersebut.

## 📄 Lisensi

Project ini dibuat untuk keperluan pembelajaran (Praktikum Mobile Programming – Universitas Muhammadiyah Sukabumi).