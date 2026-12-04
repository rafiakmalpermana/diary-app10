Modul Praktikum 10: Authentication & Authorization Diary App

Aplikasi Private Diary berbasis React Native (Expo Router) dan REST API Express.js + MySQL dengan sistem keamanan autentikasi JWT, hashing password bcryptjs, penyimpanan token native menggunakan Expo SecureStore, serta isolasi data antar pengguna.

Identitas Mahasiswa

Nama: [Rafi Akmal Permana]

NIM: [2430511065]

Kelas: [5B]

Program Studi: Teknik Informatika – Fakultas Sains dan Teknologi

Universitas: Universitas Muhammadiyah Sukabumi

Mata Kuliah: Mobile Programming (Pertemuan 10)

Dosen Pengampu: [Prajoko, S.Pd.I., M.Kom.]

Teknologi yang Digunakan

Frontend: React Native, Expo Router, Redux Toolkit, Expo SecureStore

Backend: Node.js, Express.js 5, JSON Web Token (JWT), bcryptjs

Database: MySQL (Laragon)

API Testing: Postman

Struktur Direktori

modul10/
├── diary-api10/        # Backend REST API (Express.js + MySQL)
│   ├── src/
│   │   ├── auth.js     # Endpoint register, login, profil (/me), & middleware JWT
│   │   ├── db.js       # Konfigurasi koneksi pool MySQL
│   │   ├── diaries.js  # Endpoint CRUD diary terlindungi (isolasi per user_id)
│   │   └── server.js   # Entry point Express server
│   ├── schema.sql      # Skema database diary_app10 (tabel users & diaries)
│   └── package.json
├── diary-app10/        # Frontend Mobile (React Native + Expo Router)
│   ├── app/            # Routing halaman (auth & private protected routes)
│   ├── src/            # Konfigurasi API, Redux slices, SecureStore, & UI
│   └── package.json
└── README.md


Cara Menjalankan Project

1. Database (MySQL / Laragon)

Nyalakan service MySQL di Laragon.

Import dan jalankan query yang ada di file diary-api10/schema.sql untuk membuat database diary_app10 beserta tabel users dan diaries.

2. Backend (diary-api10)

cd diary-api10
npm install
# Buat file .env (sesuaikan DB_USER, DB_PASSWORD, dan JWT_SECRET)
npm run dev


Server akan berjalan di http://localhost:3000 (cek endpoint http://localhost:3000/health).

3. Frontend (diary-app10)

cd diary-app10
npm install
# Pastikan .env berisi EXPO_PUBLIC_API_URL=http://localhost:3000
npx expo start -c


Ringkasan Konsep Keamanan (Tugas Praktikum)

Authentication vs Authorization

Authentication adalah proses memverifikasi identitas pengguna ("siapa pengguna ini?"), misalnya saat login mencocokkan email dan password untuk menerbitkan JWT.

Authorization adalah proses menentukan hak akses pengguna setelah terautentikasi ("apa yang boleh diakses?"), misalnya memastikan pengguna hanya bisa membaca, mengubah, atau menghapus catatan diary miliknya sendiri.

Hashing vs Enkripsi

Hashing (bcryptjs) bersifat satu arah (one-way). Password diubah menjadi string acak dengan salt dan tidak dapat dikembalikan ke bentuk teks aslinya; verifikasi dilakukan dengan membandingkan hash input terhadap hash di database.

Enkripsi bersifat dua arah (two-way), yaitu data dikodekan menggunakan kunci tertentu dan dapat didekripsi kembali ke bentuk aslinya.

Alasan WHERE user_id = ? Wajib pada Query SQL

Validasi di sisi aplikasi mobile (UI) saja tidak cukup karena API tetap bisa ditembak langsung lewat tools seperti Postman. Menambahkan klausa WHERE user_id = ? (berdasarkan userId hasil verifikasi JWT di backend) menjamin isolasi data di tingkat database sehingga pengguna B tidak dapat melihat, mengedit, atau menghapus catatan milik pengguna A meskipun mengetahui id catatannya.
