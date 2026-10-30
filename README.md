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

# (Opsional) URL Frontend untuk CORS di production
# FRONTEND_URL="https://your-domain.com"
```

> **Catatan Pengembang:**
> Jika `MIDTRANS_SERVER_KEY` belum diisi, sistem otomatis beralih ke mode simulasi (mock) dan developer toggle switch dapat digunakan untuk mengaktifkan undangan langsung tanpa biaya.

### Penjelasan Variabel Environment

| Variabel | Wajib | Deskripsi |
|----------|-------|-----------|
| `DATABASE_URL` | ✅ | Connection string PostgreSQL (format: `postgresql://user:pass@host:port/db?sslmode=require`) |
| `PORT` | ❌ | Port server Express (default: 8000) |
| `JWT_SECRET` | ✅ | Secret key untuk sign JWT token (min. 32 karakter) |
| `MIDTRANS_SERVER_KEY` | ❌ | Server Key dari dashboard Midtrans (sandbox/production) |
| `MIDTRANS_CLIENT_KEY` | ❌ | Client Key dari dashboard Midtrans |
| `MIDTRANS_IS_PRODUCTION` | ❌ | `true` untuk production, `false` untuk sandbox |
| `FRONTEND_URL` | ❌ | Origin frontend untuk CORS di production (jika kosong, echo origin) |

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
| `npm run heroku-postbuild` | Build script untuk deployment Koyeb/Heroku (install + build) |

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
│       ├── prisma.ts           # PrismaClient instance (singleton pattern)
│       └── index.ts            # Entrypoint Express server monolith
├── src/
│   ├── components/
│   │   ├── admin/              # Komponen Admin (StatsCards, InvitationFormModal, WaGeneratorModal)
│   │   ├── invitation/         # Komponen Undangan (ThemeContainer, CoverScreen, Sections, Toolbar)
│   │   ├── payment/            # Komponen Pembayaran (PaymentModal checkout & transfer)
│   │   └── ui/                 # Komponen umum (Toast, CustomSelect, ProtectedRoute)
│   ├── lib/
│   │   ├── api.ts              # Axios instance dengan interceptor token & auto-logout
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
│   ├── App.tsx                 # Route mapping (BrowserRouter + ProtectedRoute)
│   └── main.tsx                # React entrypoint
├── .env                        # Variabel lingkungan (jangan commit ke git!)
├── .env-example                # Template environment variables
├── Dockerfile                  # Container build config untuk deployment Koyeb/Docker
├── Procfile                    # Process types untuk Koyeb/Heroku
├── start.sh                    # Startup script production
├── package.json
├── tsconfig.json               # TypeScript config client
├── tsconfig.server.json        # TypeScript config server
├── tsconfig.node.json          # TypeScript config build tools
├── vite.config.ts              # Vite config (React + proxy + aliases)
├── tailwind.config.ts          # Tailwind CSS config
└── postcss.config.js           # PostCSS config
```

---

## 🌐 Deployment ke Koyeb (Production)

### Prerequisites
- Akun [Koyeb](https://koyeb.com) (free tier tersedia)
- Database PostgreSQL (Koyeb PostgreSQL / Supabase / Neon)
- Repository GitHub yang terhubung ke Koyeb

### Langkah Deployment

1. **Push kode ke GitHub** (branch `main`)
2. **Buat App di Koyeb** → pilih repository GitHub
3. **Set Build & Run Command** (otomatis terdeteksi dari `Procfile` & `package.json`):
   - Build: `npm install && npm run build`
   - Run: `npx prisma db push --skip-generate && npm run start`
4. **Set Environment Variables** di Koyeb Dashboard:
   ```
   DATABASE_URL=postgresql://...
   JWT_SECRET=your-super-secret-key-min-32-chars
   MIDTRANS_SERVER_KEY=SB-Mid-server-...
   MIDTRANS_CLIENT_KEY=SB-Mid-client-...
   MIDTRANS_IS_PRODUCTION=true
   PORT=8000
   NODE_ENV=production
   ```
5. **Deploy** → tunggu build selesai → buka URL yang diberikan Koyeb

### Procfile (sudah ada di repo)
```
web: npx prisma db push --skip-generate && npm run start
```

### Docker (Alternative)
```bash
# Build image
docker build -t nikahlink .

# Run container
docker run -p 8000:8000 --env-file .env nikahlink
```

---

## 🔧 Troubleshooting

### 1. Halaman Blank / White Screen saat Refresh (Error MIME Type)

**Gejala:**
```
Failed to load module script: Expected a JavaScript-or-Wasm module script
but the server responded with a MIME type of "text/html"

Refused to apply style from '/assets/index-XXXXX.css'
because its MIME type ('text/html') is not a supported stylesheet MIME type
```

**Penyebab:**
Browser merequest file asset (JS/CSS) yang tidak ada di server (hash mismatch/stale cache). SPA fallback lama mengembalikan `index.html` dengan status 200 untuk **semua** request yang tidak ketemu, termasuk `/assets/...`. Browser menolak HTML sebagai JS/CSS.

**Solusi (Sudah Diperbaiki di `server/src/index.ts`):**
SPA fallback sekarang **hanya** serve `index.html` untuk request halaman HTML. Request ke `/api`, `/assets`, `/uploads` yang tidak ketemu → dikembalikan **404 JSON**.

```typescript
// server/src/index.ts - SPA Fallback (sudah diperbaiki)
app.use((req: Request, res: Response) => {
  const requestPath = req.path;
  if (requestPath.startsWith('/api') || requestPath.startsWith('/assets') || requestPath.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Not Found' });
  }
  res.sendFile(indexHtmlPath);
});
```

**Langkah Recovery untuk User:**
1. Hard refresh: `Ctrl+Shift+R` (Windows) / `Cmd+Shift+R` (Mac)
2. Atau buka DevTools → Network → ☑️ Disable cache → Refresh
3. Atau buka **Incognito/Private window**

---

### 2. Error `EBADENGINE Unsupported engine` saat `npm install`

**Gejala:**
```
npm warn EBADENGINE Unsupported engine {
  package: '@zxing/library@0.23.0',
  required: { node: '>= 24.0.0' },
  current: { node: 'v22.15.1' }
}
```

**Solusi:**
- Upgrade Node.js ke v24+ (disarankan), ATAU
- Tambahkan `"engines": { "node": ">=22.0.0" }` di `package.json` dan abaikan warning (cuma warning, tidak bikin build gagal)

---

### 3. Database Connection Error (Prisma)

**Gejala:**
```
Error: P1001: Can't reach database server at `xxx`...
```

**Cek:**
- `DATABASE_URL` benar di `.env` / Koyeb env vars
- Database PostgreSQL running & accessible
- SSL mode benar (`?sslmode=require` untuk Koyeb/Supabase/Neon)
- IP allowlist (jika pakai Supabase/Neon)

**Fix:**
```bash
# Local development
npm run db:push

# Production (Koyeb) - otomatis di Procfile
npx prisma db push --skip-generate
```

---

### 4. CORS Error di Production

**Gejala:**
```
Access to fetch at 'https://api.xxx.com' from origin 'https://app.xxx.com'
has been blocked by CORS policy
```

**Fix:**
Set `FRONTEND_URL` di environment variables production:
```
FRONTEND_URL=https://your-frontend-domain.com
```

---

### 5. Midtrans Webhook Tidak Bekerja

**Cek:**
- Webhook URL di Midtrans Dashboard: `https://your-domain.com/api/payments/webhook`
- `MIDTRANS_SERVER_KEY` benar (production vs sandbox)
- Server accessible dari internet (bukan localhost)
- Log server: `POST /api/payments/webhook` harus return 200

---

## 📡 API Endpoints Reference

### Authentication
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/auth/login` | ❌ | Login user (return JWT di cookie HttpOnly) |
| POST | `/api/auth/logout` | ❌ | Logout (clear cookie) |
| GET | `/api/auth/me` | ✅ | Get current user profile |

### Invitations
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/invitations` | ✅ (admin) | List all invitations |
| GET | `/api/invitations/:id` | ✅ | Get invitation detail |
| POST | `/api/invitations` | ✅ (admin) | Create invitation |
| PUT | `/api/invitations/:id` | ✅ (admin/owner) | Update invitation |
| DELETE | `/api/invitations/:id` | ✅ (admin) | Delete invitation |
| GET | `/:slug` | ❌ | Public invitation page (SSR + OG tags) |

### RSVP
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/rsvps` | ❌ | Submit RSVP (public) |
| GET | `/api/rsvps/invitation/:invitationId` | ✅ (owner) | Get RSVP list |
| GET | `/api/rsvps/export/:invitationId` | ✅ (owner) | Export RSVP to CSV |

### Guests
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/guests/invitation/:invitationId` | ✅ (owner) | List guests |
| POST | `/api/guests` | ✅ (owner) | Add guest |
| PUT | `/api/guests/:id` | ✅ (owner) | Update guest |
| DELETE | `/api/guests/:id` | ✅ (owner) | Delete guest |
| POST | `/api/guests/bulk` | ✅ (owner) | Bulk import guests (CSV) |

### Payments & Orders
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/payments/checkout` | ✅ | Create Midtrans Snap token |
| POST | `/api/payments/webhook` | ❌ | Midtrans webhook handler |
| POST | `/api/payments/manual-transfer` | ✅ | Submit manual transfer proof |
| GET | `/api/orders` | ✅ (admin) | List all orders |
| PUT | `/api/orders/:id/approve` | ✅ (admin) | Approve manual transfer |

### Users (Admin Only)
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/users` | ✅ (admin) | List users |
| POST | `/api/users` | ✅ (admin) | Create user |
| PUT | `/api/users/:id/role` | ✅ (admin) | Update user role |
| DELETE | `/api/users/:id` | ✅ (admin) | Delete user |

### System Settings
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/system-settings` | ✅ (admin) | Get settings |
| PUT | `/api/system-settings/payment-enabled` | ✅ (admin) | Toggle payment (dev mode) |

---

## 💡 Tips Pengujian Pembayaran & Mode Developer

### 1. Mode Live / Realistis (Midtrans Sandbox)
1. Isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` di `.env` dari [Midtrans Sandbox Dashboard](https://dashboard.sandbox.midtrans.com/)
2. Klien buka `/client-portal` → klik **"Bayar / Upgrade Paket"** → pilih **Midtrans Snap**
3. Gunakan simulator kartu / virtual account Midtrans:
   - **Kartu**: 4811 1111 1111 1114 (exp: 01/25, CVV: 123)
   - **VA BCA**: 1234567890
   - **QRIS**: Scan dari halaman pembayaran

### 2. Mode Debugging / Cepat (Developer Testing)
1. Buka `/admin` atau `/admin/orders` sebagai Super Admin
2. Pada banner **Role Developer Only**, klik **"Matikan Pembayaran (Dev Mode)"**
3. Buka `/client-portal`, klik **"Bayar / Upgrade Paket"**
4. Klik tombol **"⚡ Aktivasi Instan Gratis (Bypass Mode)"**
5. Undangan langsung aktif tanpa proses bayar riil

---

## 🤝 Contributing

1. Fork repository ini
2. Buat branch fitur: `git checkout -b feature/nama-fitur`
3. Commit perubahan: `git commit -m "feat: deskripsi singkat"`
4. Push ke branch: `git push origin feature/nama-fitur`
5. Buat Pull Request

**Standar Commit (Conventional Commits):**
- `feat:` - Fitur baru
- `fix:` - Perbaikan bug
- `refactor:` - Refactor kode
- `docs:` - Dokumentasi
- `chore:` - Maintenance (deps, config, dll)

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah **MIT License** - lihat file [LICENSE](LICENSE) untuk detail.

---

## 👨‍💻 Author & Support

**NikahLink** dikembangkan oleh [Ihsan Shan](https://github.com/Ihsanshan27).

- 🐛 **Bug Report**: [GitHub Issues](https://github.com/Ihsanshan27/digital-wedding-invitation/issues)
- 💬 **Diskusi**: [GitHub Discussions](https://github.com/Ihsanshan27/digital-wedding-invitation/discussions)
- 📧 **Email**: ihsanshan5@gmail.com

---

## 🙏 Acknowledgments

- [React](https://react.dev/) • [Vite](https://vitejs.dev/) • [Express](https://expressjs.com/) • [Prisma](https://www.prisma.io/)
- [Tailwind CSS](https://tailwindcss.com/) • [Framer Motion](https://www.framer.com/motion/) • [Lucide](https://lucide.dev/)
- [Midtrans](https://midtrans.com/) • [Koyeb](https://www.koyeb.com/) • [PostgreSQL](https://www.postgresql.org/)