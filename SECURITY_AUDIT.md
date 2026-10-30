# 🔒 Security Audit Report — NikahLink

**Tanggal:** 30 Oktober 2026  
**Ruang lingkup:** Frontend (React/Vite) + Backend (Express/Prisma/PostgreSQL)  
**Status:** Temuan kritis perlu perbaikan segera

---

## Ringkasan Eksekutif

Audit keamanan mengidentifikasi **4 masalah kritis**, **4 masalah tinggi**, dan **5 masalah sedang** yang membutuhkan perhatian. Terbesar risiko adalah endpoint check-in yang publik tanpa autentikasi dan pembatasan akses, yang memungkinkan siapa saja mencuri data tamu dan memalsukan status kehadiran.

---

## 1. Masalah Kritis (Critical)

### C1 — Endpoint check-in publik tanpa autentikasi / otorisasi

**Endpoint yang terpengaruh:**
- `GET /api/guests/check-in-data/:slug` (publik)
- `POST /api/guests/verify-qr` (publik)
- `PUT /api/guests/:id/toggle-attendance` (publik)

**Dampak:**
- Siapa saja yang mengetahui `slug` undangan dapat mencuri data lengkap semua tamu (nama, nomor telepon, slugToken/QR, status kehadiran, ucapan).
- Siapa saja dapat menandai tamu sebagai "hadir" tanpa verifikasi, atau mencoba-tebak kode QR secara massal (brute-force).
- `toggle-attendance` tidak memvalidasi apakah guest ID milik undangan yang diminta — guest ID (UUID) yang bocor bisa digunakan untuk mengubah status kehadiran tamu undangan lain.

**Tindakan yang sudah dilakukan:**
- Frontend route `/check-in/:slug` sekarang dilindungi oleh `ProtectedRoute` (wajib login, dialihkan ke `/login?callbackUrl=...` jika belum auth).  
  Commit: `612333d`

**Tindakan yang masih diperlukan (backend):**
- Tambahkan rate limiting pada endpoint publik check-in.
- Tambahkan validasi kepemilikan undangan pada `toggle-attendance` (verifikasi `invitationId` guest milik slug yang diminta, atau sertakan slug dalam body).
- Pertimbangkan menambahkan sederhana access code/PIN untuk petugas resepsi yang tidak punya akun sistem.

---

### C2 — CORS dikonfigurasi terlalu longgar

**File:** `server/src/index.ts` baris 24-29

```ts
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
```

**Dampak:**
- `origin: true` mencerminkan origin asal permintaan secara sembarangan. Kombinasi dengan `credentials: true` memungkinkan situs web berbahaya apa saja melakukan permintaan lintas origin dengan kredensial (cookie JWT). Risiko tinggi terhadap Cross-Site Request Forgery (CSRF).

**Rekomendasi:**
- Ganti `origin: true` dengan daftar origin yang diizinkan (misalnya production domain dan `http://localhost:3000` untuk development).
- Tambahkan middleware perlindungan CSRF (double-submit cookie atau `csurf`) pada semua endpoint yang mengubah data (POST/PUT/DELETE).

---

### C3 — Tidak ada perlindungan CSRF

**Dampak:**
- Auth berbasis cookie (`token` cookie via `cookie-parser`) tanpa token CSRF. Pengguna yang login dan mengunjungi situs berbahaya bisa dikena tindakan tidak disengaja pada akun NikahLink-nya (misalnya mengubah data undangan, menghapus tamu, dll.) melalui request lintas origin.

**Rekomendasi:**
- Implementasikan CSRF token (misalnya `csurf` atau pola double-submit cookie) dan wajibkan header `X-CSRF-Token` pada semua mutasi state.

---

### C4 — Upload file tanpa validasi tipe file

**File:** `server/src/routes/upload.routes.ts`

**Dampak:**
- Pengguna yang terautentikasi dapat meng-upload file dengan ekstensi apa saja (`.html`, `.js`, `.php`, `.svg` berbahaya). File disimpan di `public/uploads` dan disajikan sebagai static file. Potensi XSS melalui file HTML/JS yang di-upload, atau serving file berbahaya kepada pengguna lain.

**Rekomendasi:**
- Batasi ekstensi/mime type yang diizinkan (hanya gambar, audio, PDF).
- Tolak file dengan ekstensi dieksekusi (`.html`, `.htm`, `.js`, `.php`, `.asp`, `.svg`).
- Beri header `Content-Disposition: attachment` untuk file yang di-upload sehingga browser tidak men-render langsung.

---

## 2. Masalah Tinggi (High)

### H1 — Error message exposes informasi internal

**Dampak:**
- Banyak controller mengembalikan `error.message` langsung ke respons HTTP (misalnya `guest.controller.ts`, `invitation.controller.ts`, `payment.controller.ts`). Ini bisa bocorkan stack trace, struktur database, atau informasi sensitif lainnya kepada klien.

**Rekomendasi:**
- Jangan kirim `error.message` mentah ke client. Log error di server sisi, kirim pesan generik ke klien (misalnya `"Terjadi kesalahan internal"`).

### H2 — OpenGraph / HTML injection tanpa sanitasi

**File:** `server/src/index.ts` baris 79-93

**Dampak:**
- Data yang dikontrol pengguna (`groomName`, `brideName`, `quoteText`, `coverImageUrl`) disisipkan langsung ke dalam HTML respons untuk OpenGraph tanpa escaping. Jika salah satu field ini mengandung HTML/JavaScript berbahaya, bisa menyebabkan XSS pada setiap pemuka yang membuka halaman undangan tersebut.

**Rekomendasi:**
- Escaping semua variabel yang disisipkan ke HTML (gunakan library escape-html atau substitusi manual karakter `<`, `>`, `"`, `'`, `&`).

### H3 — `deleteGuest` tanpa validasi kepemilikan undangan

**File:** `server/src/controllers/guest.controller.ts` baris 78-90

**Dampak:**
- Endpoint hanya dilindungi `authMiddleware` (perlu login), tapi tidak memverifikasi apakah `client` yang login adalah pemilik undangan tempat guest tersebut berada. Klien bisa menghapus tamu dari undangan klien lain jika mengetahui guest ID-nya.

**Rekomendasi:**
- Tambahkan query verifikasi: pastikan `Guest.invitationId` milik undangan yang dimiliki oleh `req.user`.

### H4 — `toggle-attendance` tidak memverifikasi pemilik undangan

**File:** `server/src/controllers/guest.controller.ts` baris 213-245

**Dampak:**
- Endpoint publik dan tidak memvalidasi hubungan antara `guest.id` dengan undangan apa pun. UUID guest yang dicuri atau ditebak bisa digunakan untuk memalsukan status kehadiran pada undangan lain.

**Rekomendasi:**
- Terima parameter `slug` atau `invitationId` dalam body dan verifikasi bahwa guest tersebut milik undangan tersebut sebelum melakukan toggle.

---

## 3. Masalah Sedang (Medium)

### M1 — Tidak ada rate limiting

**Dampak:**
- Endpoint publik (khususnya `verify-qr` dan `check-in-data`) tidak dibatasi jumlah permintaan. Rentan terhadap brute-force tebakan kode QR dan scraping massal data tamu.

**Rekomendasi:**
- Pasang `express-rate-limit` atau rate limiter sederhana pada endpoint publik check-in (misalnya maksimal 10 permintaan per menit per IP).

### M2 — JWT secret default

**File:** `.env-example`

**Dampak:**
- Jika `JWT_SECRET` tidak diubah di production, semua aplikasi dengan default yang sama bisa menghasilkan token yang valid untuk satu sama lain.

**Rekomendasi:**
- Paksa `JWT_SECRET` harus di-set melalui environment variable, jangan gunakan default hardcoded di production.

### M3 — Endpoint bypass aktivasi (dev/testing)

**File:** `server/src/controllers/payment.controller.ts` `bypassActivateInvitation`

**Dampak:**
- Memungkinkan aktivasi undangan gratis tanpa pembayaran. Jika akun admin terkompromi, penyerang dapat mengaktifkan undangan sembarangan.

**Rekomendasi:**
- Batasi endpoint ini hanya untuk mode development (`NODE_ENV !== 'production'`), atau hapus sebelum deploy production.

### M4 — Header keamanan hilang

**Dampak:**
- Tidak ada Content Security Policy (CSP), X-Content-Type-Options, X-Frame-Options, atau Strict-Transport-Security (HSTS).

**Rekomendasi:**
- Tambahkan helmet.js atau header keamanan manual pada Express.

### M5 — Tidak ada logging akses terstruktur

**Dampak:**
- Sulit melakukan forensic saat terjadi insiden keamanan karena tidak ada catatan siapa, kapan, dan endpoint mana yang diakses.

**Rekomendasi:**
- Tambahkan middleware logging akses (Morgan atau serupa) yang mencatat IP, user agent, endpoint, status code, dan user ID.

---

## Prioritas Perbaikan (disarankan)

| Prioritas | Masalah | Tindakan |
|-----------|---------|----------|
| 1 | C1 — Endpoint check-in publik | Rate limiting + validasi kepemilikan |
| 2 | C2 — CORS longgar | Batasi origin, aktifkan CSRF |
| 3 | C3 — Tanpa CSRF | Implementasi CSRF token |
| 4 | C4 — Upload file tanpa validasi | Batasi tipe file + Content-Disposition |
| 5 | H1 — Error expose internal | Sanitasi error response |
| 6 | H2 — OG injection | Escape data di HTML |
| 7 | H3/H4 — Tanpa validasi kepemilikan | Tambahkan cek userId/invitationId |

---

## Catatan Implementasi

Perbaikan frontend (route `/check-in/:slug` wajib login) sudah diterapkan di commit `612333d`. Perbaikan backend (CORS, rate limiting, CSRF, validasi kepemilikan, sanitasi error, dll.) perlu dilakukan di `server/src/` dan dipasangkan ulang ke server.
