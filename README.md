# 💍 NikahLink - Multi-Tenant Digital Wedding Invitation Platform

Platform SaaS Undangan Pernikahan Digital berbasis **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **Prisma ORM (SQLite)**. Platform ini memungkinkan pengelolaan multi-klien (multi-tenant) dengan routing dinamis per slug, personalisasi nama tamu undangan, kado digital QRIS, rekap RSVP real-time, WhatsApp generator, dan builder interaktif.

---

## 📋 Prasyarat Sistem (Prerequisites)

Sebelum memulai, pastikan perangkat Anda sudah terinstal:
- **Node.js**: Versi LTS 18.x atau 20.x ke atas ([Unduh Node.js](https://nodejs.org/))
- **npm** (otomatis terpasang bersama Node.js) atau **pnpm** / **yarn**
- **Git** (opsional)

---

## 🚀 Langkah-Langkah Menjalankan di Lokal

Ikuti langkah-langkah mudah berikut untuk menjalankan proyek dari awal:

### 1. Masuk ke Direktori Proyek
Buka terminal (Command Prompt / PowerShell / Git Bash / Terminal VS Code) dan pastikan Anda berada di root folder proyek:
```bash
cd "Multi-Tenant Digital Wedding Invitation Platform"
```

### 2. Instal Dependensi
Jalankan perintah instalasi paket:
```bash
npm install
```

### 3. Konfigurasi Environment Variables (`.env`)
Pastikan file `.env` sudah ada di root direktori. Jika belum ada, buat file bernama `.env` dan isi dengan konfigurasi berikut:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="nikahlink-super-secret-key-2026-platform"
NEXTAUTH_URL="http://localhost:3000"
```

> **Catatan:**
> - `DATABASE_URL`: Menggunakan SQLite lokal (`dev.db` di folder `prisma/`). Tidak memerlukan instalasi database server eksternal.
> - `NEXTAUTH_SECRET`: String acak bebas untuk enkripsi sesi token autentikasi.
> - `NEXTAUTH_URL`: URL lokal aplikasi saat dijalankan.

### 4. Setup Database & Generate Prisma Client
Jalankan sinkronisasi skema Prisma ke database SQLite:
```bash
npm run db:push
```
*Perintah ini akan membuat file database `prisma/dev.db` dan meng-generate Prisma Client secara otomatis.*

### 5. Seed Data Awal (Dummy / Demo Data)
Isi database dengan data awal (akun Admin, akun Klien, 2 contoh undangan pernikahan lengkap, daftar tamu, dan contoh RSVP):
```bash
npm run db:seed
```

### 6. Jalankan Server Development
Mulai server development Next.js:
```bash
npm run dev
```

Buka browser favorit Anda dan akses:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 Kredensial Akun Bawaan (Default Login)

Setelah menjalankan `npm run db:seed`, Anda bisa login ke **[http://localhost:3000/login](http://localhost:3000/login)** menggunakan akun berikut:

| Peran (Role) | Email | Password | Akses Halaman |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@weddingapp.com` | `admin123` | Dashboard Admin (`/admin`), Manajemen Klien, Analitik |
| **Klien / Pengantin** | `romeo@weddingapp.com` | `client123` | Portal Klien (`/client-portal`), Builder Undangan |

---

## 🌐 Rute & URL Penting untuk Dicoba

- **Halaman Utama (Landing Page):**
  - `http://localhost:3000`
- **Halaman Login:**
  - `http://localhost:3000/login`
- **Super Admin Dashboard:**
  - `http://localhost:3000/admin`
- **Client Self-Service Portal:**
  - `http://localhost:3000/client-portal`
- **Contoh Undangan Pernikahan (Dynamic Slug):**
  - Romeo & Juliet: `http://localhost:3000/romeo-juliet`
  - Reza & Nisa: `http://localhost:3000/reza-nisa`
- **Undangan dengan Personalisasi Tamu:**
  - `http://localhost:3000/romeo-juliet?to=Budi+Santoso`
  - `http://localhost:3000/reza-nisa?to=Siti+Rahma`
- **Mode Quick Edit Inline:**
  - `http://localhost:3000/romeo-juliet?editMode=true`

---

## 🛠️ Daftar Perintah Tersedia (NPM Scripts)

| Perintah | Keterangan |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Next.js di port 3000 |
| `npm run build` | Melakukan compile dan build bundle production |
| `npm run start` | Menjalankan server dalam mode production (setelah di-build) |
| `npm run lint` | Menjalankan pengecekan ESLint untuk memeriksa kualitas kode |
| `npm run db:push` | Menyinkronkan skema `prisma/schema.prisma` ke database SQLite |
| `npm run db:seed` | Menjalankan script seeder `prisma/seed.ts` untuk mengisi data dummy |
| `npm run db:studio` | Membuka UI Prisma Studio di browser (`http://localhost:5555`) untuk melihat/mengedit isi database secara visual |

---

## 📁 Struktur Direktori Proyek

```text
├── prisma/
│   ├── schema.prisma      # Skema database SQLite (Profile, Invitation, Guest, RsvpAndWish)
│   ├── seed.ts            # Script pengisian data awal
│   └── dev.db             # File database SQLite (dibuat setelah db:push)
├── public/                # Asset statis publik
├── src/
│   ├── app/
│   │   ├── [clientSlug]/  # Halaman undangan dinamis klien (Mobile-first)
│   │   ├── admin/         # Dashboard Super Admin
│   │   ├── api/           # Endpoint API Next.js (auth, invitations, rsvps, guests, analytics)
│   │   ├── client-portal/ # Dashboard mandiri klien & builder
│   │   ├── login/         # Halaman login autentikasi NextAuth
│   │   ├── layout.tsx     # Root layout Next.js
│   │   └── page.tsx       # Landing page promosi platform
│   ├── components/
│   │   ├── admin/         # Komponen dashboard admin (Stats, modal, WA generator)
│   │   ├── invitation/    # Komponen undangan (Cover, music, gallery, RSVP, envelope)
│   │   └── ui/            # Komponen UI umum (Toast, file uploader, custom select)
│   ├── lib/
│   │   ├── auth.ts        # Konfigurasi NextAuth Options & JWT
│   │   ├── prisma.ts      # Singleton instance PrismaClient
│   │   ├── themes.ts      # Preset tema (Rustic, Elegant Gold, Romantic Rose, dll)
│   │   └── types.ts       # Definisi TypeScript interface
│   └── middleware.ts      # Proteksi rute /admin dan /client-portal berbasis role
├── .env                   # Variabel lingkungan
├── package.json           # Dependensi dan script proyek
└── tailwind.config.ts     # Konfigurasi styling Tailwind CSS
```

---

## ❓ Troubleshooting & Tips

1. **Port 3000 Sedang Digunakan:**
   Jika port 3000 sudah dipakai aplikasi lain, Next.js otomatis memakai port berikutnya (misal `3001`). Anda bisa membuka sesuai URL yang muncul di log terminal.
2. **Ingin Mereset Database ke Kondisi Semula:**
   Hapus file `prisma/dev.db` (dan `prisma/dev.db-journal` jika ada), lalu jalankan kembali:
   ```bash
   npm run db:push
   npm run db:seed
   ```
3. **Melihat & Mengedit Isi Database Secara Visual:**
   Gunakan Prisma Studio dengan menjalankan:
   ```bash
   npm run db:studio
   ```
   Lalu buka browser di `http://localhost:5555`.

