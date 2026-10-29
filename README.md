# 💍 NikahLink - Multi-Tenant Digital Wedding Invitation Platform

Platform SaaS Undangan Pernikahan Digital Multi-Tenant berbasis **React (Vite SPA)**, **Express.js API Server (Monolith)**, **TypeScript**, **Tailwind CSS**, dan **Prisma ORM (PostgreSQL)**.

Platform ini siap pakai untuk kebutuhan produksi maupun komersial dengan fitur routing dinamis per slug, personalisasi nama tamu, amplop digital QRIS, rekap RSVP real-time, WhatsApp link generator, mode edit visual langsung (*inline edit*), manajemen pengguna & role, serta sistem pembayaran terintegrasi (**Midtrans Snap & Manual Transfer**) lengkap dengan **Developer Testing Mode**.

---

## 🚀 Fitur Unggulan Platform

1. **Multi-Tenant Dynamic Slug Routing (`/:slug`)**:
   - Setiap klien memiliki URL undangan tersendiri yang terisolasi sempurna (misal: `/romeo-juliet`, `/reza-nisa`).
2. **Personalisasi Tamu Undangan (`?to=Nama+Tamu`)**:
   - Menampilkan sapaan nama tamu di sampul undangan dan teks pesan undangan secara personal.
3. **Generator Pesan WhatsApp**:
   - Menghasilkan format pesan WhatsApp otomatis lengkap dengan link personalisasi tamu sekali klik.
4. **Mode Edit Visual Langsung (`?editMode=true`)**:
   - Toolbar floating untuk mengedit teks dan detail undangan langsung pada tampilan undangan secara live.
5. **Amplop Digital & QRIS**:
   - Fitur salin nomor rekening bank (BCA, Mandiri, dll) dan scan QRIS digital.
6. **RSVP & Buku Tamu Interaktif**:
   - Form konfirmasi kehadiran (Hadir, Ragu, Tidak Hadir), jumlah pax, doa ucapan, confetti animation, serta export rekap ke Excel (CSV).
7. **Manajemen Pengguna & Pengaturan Role (`/admin/users`)**:
   - Super Admin dapat melihat daftar user, menambah user baru, mengubah role (`admin` ↔ `client`), dan menghapus user.
8. **Sistem Pembayaran & Paket Undangan (`/admin/orders`)**:
   - **Pilihan Paket**: Basic (Rp 49.000), Premium (Rp 99.000), VIP (Rp 199.000).
   - **Midtrans Snap**: Pembayaran otomatis QRIS, GoPay, ShopeePay, dan Virtual Account Bank.
   - **Transfer Bank Manual**: Klien mengunggah bukti transfer, dan Admin menyetujui (ACC) dengan satu klik.
   - **Webhook Otomatis**: Otomatis mengaktifkan masa aktif undangan (`isActive: true`) setelah lunas.
9. **Developer Testing & Debugging Mode**:
   - Tombol sakelar (switch) khusus pengembang di Dashboard Admin untuk mematikan/menyalakan fitur pembayaran secara instan.
   - Saat dinonaktifkan, klien atau developer dapat langsung mengaktifkan undangan secara gratis (*Instant Bypass*) untuk mempermudah testing dan demo.

---

## 🛠️ Arsitektur & Teknologi (Tech Stack)

- **Frontend**: React 18, Vite, React Router DOM v7, Tailwind CSS, Framer Motion, Lucide React, Axios.
- **Backend**: Express.js (v5), Node.js, TypeScript (`tsx watch`), JWT Authentication, Cookie Parser, Multer.
- **Database & ORM**: PostgreSQL (Koyeb Hosted / Supabase / Neon), Prisma ORM v5.
- **Payment Gateway**: Midtrans Snap API (Sandbox & Production) + Manual Bank Transfer.

---

## 📋 Prasyarat Sistem (Prerequisites)

Sebelum menjalankan aplikasi, pastikan perangkat Anda telah terpasang:
- **Node.js**: Versi 18.x, 20.x, atau 22.x LTS ([Unduh Node.js](https://nodejs.org/))
- **npm** (bawaan Node.js)
- Akses koneksi internet untuk database PostgreSQL (Koyeb)

---

## ⚙️ Konfigurasi Environment (`.env`)

Pastikan file `.env` berada di root direktori proyek dengan variabel berikut:

```env
# Koneksi Database PostgreSQL (Koyeb / Cloud / Lokal)
DATABASE_URL="postgresql://koyeb-adm:PASSWORD@ep-hidden-dream-baklqemr.c-8.eu-central-1.pg.koyeb.app/koyebdb?sslmode=require"

# Port Server
PORT=8000

# Secret Key untuk JWT Token Autentikasi
JWT_SECRET="nikahlink-super-secret-jwt-key-2026-platform"

# Kredensial Midtrans Snap Payment Gateway
MIDTRANS_SERVER_KEY="SB-Mid-server-XXXXX"
MIDTRANS_CLIENT_KEY="SB-Mid-client-XXXXX"
MIDTRANS_IS_PRODUCTION=false
```

> **Catatan Pengembang:**
> Jika `MIDTRANS_SERVER_KEY` belum diisi, sistem otomatis beralih ke mode simulasi (mock) dan developer toggle switch dapat digunakan untuk mengaktifkan undangan langsung tanpa biaya.

---

## 🏁 Panduan Menjalankan Proyek

### 1. Masuk ke Folder Proyek & Instal Dependensi
```bash
npm install
```

### 2. Sinkronkan Skema Database & Jalankan Seeder
```bash
# Sinkronkan skema Prisma ke database PostgreSQL
npm run db:push

# Isi data awal (Akun Admin, Klien, contoh undangan, data tamu & rsvp)
npm run db:seed
```

### 3. Jalankan Server Development
```bash
npm run dev
```
Perintah ini akan menjalankan frontend Vite (port 3000) dan backend Express (port 8000) secara bersamaan (*concurrently*):
- 🌐 **Frontend (Vite)**: `http://localhost:3000`
- ⚙️ **Backend API (Express)**: `http://localhost:8000`

---

## 🔑 Kredensial Akun Bawaan (Default Login)

Akses halaman login di **[http://localhost:3000/login](http://localhost:3000/login)** menggunakan akun berikut:

| Peran (Role) | Email | Password | Akses & Wewenang |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@weddingapp.com` | `admin123` | Dashboard Admin (`/admin`), Kelola User (`/admin/users`), Data Transaksi (`/admin/orders`), Switch Developer Mode |
| **Klien / Pengantin** | `romeo@weddingapp.com` | `client123` | Portal Klien (`/client-portal`), Builder & Edit Undangan, Checkout Paket |

---

## 🌐 Rute Halaman Aplikasi

| Halaman | URL | Keterangan |
| :--- | :--- | :--- |
| **Landing Page** | `http://localhost:3000/` | Halaman promosi platform & daftar live preview tema |
| **Login** | `http://localhost:3000/login` | Autentikasi JWT Admin & Klien |
| **Dashboard Super Admin** | `http://localhost:3000/admin` | Monitoring total klien, undangan, RSVP, dan switch mode pembayaran |
| **Manajemen User** | `http://localhost:3000/admin/users` | Pengaturan role user (`admin` / `client`) dan tambah akun |
| **Laporan Transaksi** | `http://localhost:3000/admin/orders` | Monitoring omzet, riwayat order, ACC bukti transfer, & dev toggle |
| **Portal Klien Mandiri** | `http://localhost:3000/client-portal` | Dashboard klien, aktivasi paket, kelola tamu & ekspor RSVP |
| **Undangan Romeo & Juliet** | `http://localhost:3000/romeo-juliet` | Contoh undangan aktif tema Rustic |
| **Undangan Reza & Nisa** | `http://localhost:3000/reza-nisa` | Contoh undangan aktif tema Modern Dark |
| **Personalisasi Tamu** | `http://localhost:3000/reza-nisa?to=Budi+Santoso` | Personalisasi sapaan nama tamu di cover undangan |
| **Inline Visual Edit** | `http://localhost:3000/reza-nisa?editMode=true` | Mode pengeditan konten langsung pada layout undangan |

---

## 📜 Daftar NPM Scripts

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan Vite (port 3000) dan Express Server (port 8000) sekaligus |
| `npm run dev:client` | Hanya menjalankan server Vite client |
| `npm run dev:server` | Hanya menjalankan backend Express server (`tsx watch`) |
| `npm run build` | Melakukan build bundle production client (`vite build`) dan compile server (`tsc`) |
| `npm run start` | Menjalankan aplikasi mode production pada port 8000 |
| `npm run db:push` | Menyinkronkan model `schema.prisma` ke PostgreSQL Koyeb |
| `npm run db:seed` | Menjalankan seed data akun awal dan contoh undangan pernikahan |
| `npm run db:studio` | Membuka UI web Prisma Studio di browser (`http://localhost:5555`) |

---

## 📁 Struktur Direktori Proyek

```text
├── prisma/
│   ├── schema.prisma           # Skema Prisma PostgreSQL (Profile, Invitation, Guest, Order, SystemSetting)
│   └── seed.ts                 # Script seeder akun dan dummy data undangan
├── public/                     # Static assets & file uploads klien (/uploads)
├── server/
│   └── src/
│       ├── controllers/        # Express controllers (auth, invitation, rsvp, guest, user, payment, analytics)
│       ├── middlewares/        # JWT authMiddleware & adminOnly protection
│       ├── routes/             # Express API routes
│       ├── services/           # Midtrans Snap SDK service & signature verification
│       ├── utils/              # JWT helper & cryptography
│       ├── prisma.ts           # PrismaClient instance
│       └── index.ts            # Entrypoint Express server monolith
├── src/
│   ├── components/
│   │   ├── admin/              # Komponen Admin (StatsCards, InvitationFormModal, WaGeneratorModal)
│   │   ├── invitation/         # Komponen Undangan (ThemeContainer, CoverScreen, Sections, Toolbar)
│   │   ├── payment/            # Komponen Pembayaran (PaymentModal checkout & transfer)
│   │   └── ui/                 # Komponen umum (Toast, CustomSelect)
│   ├── lib/
│   │   ├── api.ts              # Axios instance dengan interceptor token
│   │   ├── authContext.tsx     # React Context Autentikasi JWT
│   │   ├── themes.ts           # Konfigurasi preset tema visual
│   │   └── types.ts            # Definisi TypeScript interface
│   ├── pages/                  # Halaman Aplikasi React Router
│   │   ├── LandingPage.tsx     # Halaman utama
│   │   ├── LoginPage.tsx       # Halaman login
│   │   ├── AdminPage.tsx       # Dashboard Super Admin
│   │   ├── UsersPage.tsx       # Manajemen User & Role
│   │   ├── OrdersPage.tsx      # Manajemen Transaksi & Keuangan
│   │   ├── ClientPortalPage.tsx# Portal Mandiri Klien & Aktivasi Paket
│   │   └── InvitationPage.tsx  # Halaman Undangan Dinamis (/:slug)
│   ├── App.tsx                 # Route mapping
│   └── main.tsx                # React entrypoint
├── .env                        # Variabel lingkungan
├── Dockerfile                  # Container build config untuk deployment Koyeb/Docker
└── package.json
```

---

## 💡 Tips Pengujian Pembayaran & Mode Developer

1. **Untuk Mode Live / Realistis**:
   - Isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` di `.env` dari dashboard [Midtrans Sandbox](https://dashboard.sandbox.midtrans.com/).
   - Klien membuka `/client-portal` -> klik **"Bayar / Upgrade Paket"** -> pilih metode **Midtrans Snap**.
   - Gunakan simulator kartu / virtual account Midtrans untuk melakukan pembayaran dummy.
2. **Untuk Mode Debugging / Cepat (Developer Testing)**:
   - Buka `/admin` atau `/admin/orders`.
   - Pada banner **Role Developer Only**, klik **"Matikan Pembayaran (Dev Mode)"**.
   - Sekarang, buka `/client-portal`, klik **"Bayar / Upgrade Paket"**, dan klik tombol **"⚡ Aktivasi Instan Gratis (Bypass Mode)"**.
   - Undangan klien akan langsung berstatus aktif dan ter-upgrade tanpa proses bayar riil.
