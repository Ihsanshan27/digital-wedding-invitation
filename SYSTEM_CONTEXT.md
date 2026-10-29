# 💍 NikahLink — System Context

> Platform SaaS Undangan Pernikahan Digital Multi-Tenant  
> Stack: **React 18 + Vite** · **Express.js v5** · **PostgreSQL (Koyeb)** · **Prisma ORM**  
> Last updated: 2026-10-29

---

## 1. Overview

**NikahLink** adalah platform B2B2C untuk membuat undangan pernikahan digital yang bisa dipersonalisasi. Setiap pasangan mendapatkan URL unik `nikahlink.com/<slug>` yang berfungsi sebagai halaman undangan interaktif.

**Model Bisnis**: Admin onboard klien → Klien membuat undangan → Tamu membuka undangan via link WhatsApp → Check-in QR Code di hari H.

---

## 2. Tech Stack

| Layer | Teknologi | Versi | Catatan |
|---|---|---|---|
| Frontend | React + Vite | React 18.3, Vite 8.3 | SPA, TypeScript, TailwindCSS 3.4 |
| Backend | Express.js | v5.3 | TypeScript, monolith |
| ORM | Prisma | v5.20 | PostgreSQL provider |
| Database | PostgreSQL | — | Hosted di **Koyeb** |
| Auth | JWT | jsonwebtoken v9 | Cookie-based + Bearer token |
| Styling | Tailwind CSS + Framer Motion | — | Dark theme UI |
| Animation | canvas-confetti | v1.9 | Untuk cover screen |
| Icons | lucide-react | v0.453 | Seluruh ikon UI |
| HTTP Client | axios | v1.21 | Di frontend (`src/lib/api.ts`) |
| Deployment | Koyeb | — | `Procfile` + `Dockerfile` |
| Dev Runner | concurrently + tsx watch | — | `npm run dev` → port 3000 (Vite) + 8000 (Express) |

---

## 3. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                        KOYEB (Cloud)                        │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Express.js Server (:8000)               │   │
│  │                                                      │   │
│  │  ┌────────────┐   ┌──────────────┐  ┌────────────┐  │   │
│  │  │ API Routes │   │  OG Injector │  │ SPA Static │  │   │
│  │  │ /api/*     │   │  /:slug GET  │  │ /dist/*    │  │   │
│  │  └────────────┘   └──────────────┘  └────────────┘  │   │
│  └──────────────────────┬───────────────────────────────┘   │
│                         │                                   │
│  ┌──────────────────────▼───────────────────────────────┐   │
│  │              PostgreSQL (Koyeb Managed)              │   │
│  │  Profile · Invitation · Guest · RsvpAndWish          │   │
│  │  Order · SystemSetting                               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

Browser User:
  localhost:3000 (dev) ──► Vite Dev Server ──► proxy ke :8000
  production           ──► Express static :8000 langsung
```

> [!NOTE]
> Di production (Koyeb), Express menyajikan file `dist/` hasil `vite build`. Tidak ada CDN atau reverse proxy terpisah — satu proses Node.js yang serve semuanya.

---

## 4. Struktur Direktori

```
├── src/                          ← React Frontend (Vite)
│   ├── App.tsx                   ← Router utama
│   ├── main.tsx                  ← Entry point React
│   ├── lib/
│   │   ├── api.ts                ← axios instance (baseURL: /api)
│   │   ├── authContext.tsx       ← Context auth (JWT + user profile)
│   │   ├── types.ts              ← TypeScript interfaces global
│   │   ├── themes.ts             ← Konfigurasi 5 tema undangan
│   │   └── utils.ts              ← Helper functions
│   ├── pages/
│   │   ├── LandingPage.tsx       ← Homepage marketing (/)
│   │   ├── LoginPage.tsx         ← Login admin/client (/login)
│   │   ├── AdminPage.tsx         ← Dashboard super-admin (/admin)
│   │   ├── UsersPage.tsx         ← Manajemen user (/admin/users)
│   │   ├── OrdersPage.tsx        ← Data transaksi (/admin/orders)
│   │   ├── ClientPortalPage.tsx  ← Portal klien (/client-portal)
│   │   ├── InvitationPage.tsx    ← Undangan publik (/:slug)
│   │   └── CheckInPage.tsx       ← Meja penerima tamu (/check-in/:slug)
│   └── components/
│       ├── admin/
│       │   ├── InvitationFormModal.tsx  ← Form buat/edit undangan
│       │   ├── WaGeneratorModal.tsx     ← Generator link WhatsApp per tamu
│       │   ├── GalleryUploader.tsx      ← Upload foto gallery
│       │   └── StatsCards.tsx           ← Stat widgets admin
│       ├── invitation/
│       │   ├── InvitationRenderer.tsx   ← Orchestrator render undangan
│       │   ├── CoverScreen.tsx          ← Halaman sampul + QR tiket tamu
│       │   ├── BrideGroomSection.tsx    ← Profil pengantin
│       │   ├── EventSection.tsx         ← Info akad & resepsi + peta
│       │   ├── LoveStorySection.tsx     ← Timeline love story
│       │   ├── GallerySection.tsx       ← Gallery foto
│       │   ├── RsvpSection.tsx          ← Form RSVP & ucapan
│       │   ├── DigitalEnvelopeSection.tsx ← Amplop digital (bank + QRIS)
│       │   ├── GreetingSection.tsx      ← Sambutan & quote
│       │   ├── AudioPlayer.tsx          ← Background music player
│       │   ├── MusicSelectorModal.tsx   ← Pilih/upload musik
│       │   ├── GuestBookExportModal.tsx ← Export buku tamu PDF
│       │   ├── ThemeContainer.tsx       ← Wrapper tema visual
│       │   ├── InlineEditableText.tsx   ← Edit teks langsung di undangan
│       │   ├── InlineEditableImage.tsx  ← Edit gambar langsung
│       │   ├── InlineEditContext.tsx    ← Context state inline edit
│       │   └── InlineEditToolbar.tsx   ← Toolbar floating edit
│       ├── payment/
│       │   └── PaymentModal.tsx         ← Modal checkout 3 paket
│       └── ui/
│           ├── Toast.tsx                ← Notifikasi toast global
│           ├── CustomSelect.tsx         ← Dropdown custom
│           └── FileUploadInput.tsx      ← Komponen upload file
│
├── server/src/                   ← Express.js Backend
│   ├── index.ts                  ← Entry point server + OG injector
│   ├── prisma.ts                 ← Prisma client singleton
│   ├── middlewares/
│   │   └── auth.middleware.ts    ← JWT verify middleware
│   ├── utils/
│   │   └── jwt.ts                ← Sign & verify JWT
│   ├── services/
│   │   └── midtrans.service.ts   ← Midtrans Snap API (+ mock mode)
│   ├── routes/
│   │   ├── auth.routes.ts        ← /api/auth
│   │   ├── invitation.routes.ts  ← /api/invitations
│   │   ├── guest.routes.ts       ← /api/guests
│   │   ├── rsvp.routes.ts        ← /api/rsvps
│   │   ├── payment.routes.ts     ← /api/payments
│   │   ├── analytics.routes.ts   ← /api/analytics
│   │   ├── upload.routes.ts      ← /api/upload (multer)
│   │   └── user.routes.ts        ← /api/users
│   └── controllers/
│       ├── auth.controller.ts
│       ├── invitation.controller.ts
│       ├── guest.controller.ts   ← ⚠️ Raw SQL only (lihat catatan Prisma)
│       ├── rsvp.controller.ts
│       ├── payment.controller.ts
│       ├── analytics.controller.ts
│       └── user.controller.ts
│
├── prisma/
│   ├── schema.prisma             ← Schema database
│   └── seed.ts                   ← Seed data awal
│
├── public/                       ← Static assets + uploads
│   └── uploads/                  ← File yang di-upload user
│
├── dist/                         ← Output Vite build (gitignored)
├── dist-server/                  ← Output tsc server build (gitignored)
├── Dockerfile                    ← Container definition
├── Procfile                      ← Koyeb process definition
├── .env                          ← Environment variables (lokal)
└── package.json
```

---

## 5. Database Schema (ERD Ringkas)

```
Profile (user)
  ├── id, email, password, role (admin|client), name
  ├──▶ Invitation[] (one-to-many)
  └──▶ Order[]

Invitation
  ├── id, slug (UNIQUE), userId, themeId, packageType
  ├── groomName, groomFullName, groomParents, groomPhoto, groomInstagram
  ├── brideName, brideFullName, brideParents, bridePhoto, brideInstagram
  ├── akad* (date, time, location, address, mapUrl)
  ├── resep* (date, time, location, address, mapUrl)
  ├── musicUrl, coverImageUrl, videoUrl, streamingUrl, dressCode
  ├── greetingTitle, greetingText, closingText, quoteText, quoteSource
  ├── qrisImageUrl, giftRecipient, giftPhone, giftAddress
  ├── galleryImages (JSON string), bankAccounts (JSON string), loveStory (JSON string)
  ├── viewsCount, isActive, expiresAt
  ├──▶ Guest[]
  ├──▶ RsvpAndWish[]
  └──▶ Order[]

Guest
  ├── id, invitationId, name, phoneNumber
  ├── slugToken (kode unik QR tiket, format: QR-NAMA-SLUG)
  ├── paxAllocated (jumlah kursi), hasAttended, attendedAt
  └── greeting

RsvpAndWish
  ├── id, invitationId, guestName
  ├── attendanceStatus (HADIR|TIDAK_HADIR|RAGU)
  ├── paxCount, wishMessage
  └── createdAt

Order
  ├── id, orderNumber (ORD-YYYYMMDD-XXXXX), userId, invitationId
  ├── packageType (basic|premium|vip), amount (IDR)
  ├── status (PENDING|PAID|EXPIRED|FAILED|CANCELLED)
  ├── paymentChannel (MIDTRANS_SNAP|MANUAL_TRANSFER)
  ├── snapToken, snapRedirectUrl, paymentType
  ├── proofImageUrl (untuk transfer manual)
  └── paidAt

SystemSetting
  └── key (PK), value, updatedAt
      └── key: "PAYMENTS_ENABLED" → "true"|"false"
```

---

## 6. API Endpoints

### Auth — `/api/auth`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | `/register` | ❌ | Registrasi akun baru |
| POST | `/login` | ❌ | Login, return JWT cookie |
| POST | `/logout` | ✅ | Hapus cookie |
| GET | `/me` | ✅ | Data user login |

### Invitations — `/api/invitations`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/` | ✅ Admin | Semua undangan |
| POST | `/` | ✅ Admin | Buat undangan baru |
| GET | `/:slug` | ❌ Publik | Data undangan (termasuk guests[]) |
| PUT | `/:id` | ✅ Admin | Update undangan |
| DELETE | `/:id` | ✅ Admin | Hapus undangan |
| POST | `/:id/increment-views` | ❌ | Tambah view counter |

### Guests — `/api/guests`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/check-in-data/:slug` | ❌ Publik | Data meja check-in (stats + daftar tamu) |
| POST | `/verify-qr` | ❌ Publik | Verifikasi kode QR + mark hadir |
| PUT | `/:id/toggle-attendance` | ❌ Publik | Toggle hadir/belum manual |
| GET | `/` | ✅ | List tamu (by invitationId query) |
| POST | `/` | ✅ | Tambah tamu + generate QR token |
| DELETE | `/:id` | ✅ | Hapus tamu |

### RSVP — `/api/rsvps`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/` | ✅ | List RSVP (by invitationId) |
| POST | `/` | ❌ Publik | Submit RSVP dari halaman undangan |
| DELETE | `/:id` | ✅ | Hapus RSVP |

### Payments — `/api/payments`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | `/checkout` | ✅ | Buat order + Midtrans Snap token |
| POST | `/manual-transfer` | ✅ | Buat order manual transfer |
| POST | `/webhook/midtrans` | ❌ | Webhook notifikasi Midtrans |
| GET | `/orders` | ✅ Admin | List semua order |
| PUT | `/orders/:id/approve-manual` | ✅ Admin | Approve transfer manual |
| POST | `/toggle-feature` | ✅ Admin | Toggle sistem pembayaran On/Off |
| POST | `/bypass-activate` | ✅ | Bypass aktivasi (dev mode) |

### Upload — `/api/upload`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | `/image` | ✅ | Upload gambar → simpan ke `/public/uploads/` |

### Analytics — `/api/analytics`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/dashboard` | ✅ Admin | Statistik platform global |

### Users — `/api/users`
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/` | ✅ Admin | List semua user |
| DELETE | `/:id` | ✅ Admin | Hapus user |

---

## 7. Halaman & Routes (Frontend)

| Path | Komponen | Akses | Deskripsi |
|------|----------|-------|-----------|
| `/` | LandingPage | Publik | Homepage marketing NikahLink |
| `/login` | LoginPage | Publik | Login admin & client |
| `/admin` | AdminPage | Admin | Dashboard: list undangan, buat baru, developer controls |
| `/admin/users` | UsersPage | Admin | Manajemen akun user |
| `/admin/orders` | OrdersPage | Admin | Data transaksi + approve manual |
| `/client-portal` | ClientPortalPage | Client | Portal klien: lihat undangan, upgrade paket, QR |
| `/check-in/:slug` | CheckInPage | Publik* | Meja penerima tamu: scan QR, daftar kehadiran |
| `/:slug` | InvitationPage | Publik | Halaman undangan digital per pasangan |

*`/check-in/:slug` tidak memerlukan auth — dirancang untuk diakses petugas resepsi via tablet/HP

---

## 8. Fitur Utama

### A. Undangan Digital Multi-Tema
- 5 tema visual: `elegant-gold`, `rustic`, `minimalist-floral`, `romantic-rose`, `modern-dark`
- Inline editing langsung di preview undangan (tanpa form terpisah)
- Semua section dapat diedit: foto, teks, lokasi, galeri, dll.
- OpenGraph metadata injection untuk share WhatsApp (thumbnail + judul)

### B. QR Code Check-in System
- Setiap tamu punya `slugToken` unik (format: `QR-NAMATAMU-SLUG`)
- Link undangan personal: `/:slug?to=NamaTamu&code=SLUG_TOKEN`
- Tamu bisa lihat "Tiket QR Code" di cover undangan
- Halaman `/check-in/:slug`: scan via kamera, atau ketik kode manual, atau barcode gun
- Toggle kehadiran manual, beep audio sukses/gagal
- Stats real-time: total tamu, sudah hadir, belum hadir, total pax masuk

### C. Sistem Pembayaran
- 3 paket: **Basic** (Rp 49.000), **Premium** (Rp 99.000), **VIP** (Rp 199.000)
- Payment via **Midtrans Snap** (QRIS, GoPay, bank transfer, dll)
- Payment via **Transfer Manual** (upload bukti)
- Admin approve manual transfer
- Developer toggle: matikan/nyalakan sistem bayar (disimpan di `SystemSetting` DB)
- Bypass mode untuk development/testing

### D. Generator Link WhatsApp
- Generate link personal per tamu: `/:slug?to=NamaTamu`
- Tamu yang nama-nya cocok langsung disambut dengan nama + QR tiket
- Bisa copy, atau langsung buka WhatsApp Web

### E. RSVP & Buku Tamu
- Konfirmasi kehadiran (Hadir / Tidak Hadir / Ragu)
- Pesan ucapan
- Export buku tamu ke PDF (print dialog browser)

### F. Galeri & Media
- Upload foto galeri
- Background music (preset 4 lagu + upload MP3 + custom URL)
- Cover photo, foto pengantin
- Streaming URL (YouTube embed)

### G. Amplop Digital
- Transfer bank (tampilkan nomor rekening)
- QRIS (upload gambar QRIS)
- Alamat fisik untuk yang mau kirim kado

---

## 9. Environment Variables

```env
DATABASE_URL="postgresql://koyeb-adm:PASSWORD@ENDPOINT.koyeb.app/koyebdb?sslmode=require"
PORT=8000
JWT_SECRET="nikahlink-super-secret-jwt-key-2026-production"
NODE_ENV="development"

# Optional (payment)
MIDTRANS_SERVER_KEY="SB-Mid-server-xxxx"   # Kosong = mock mode
MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxx"
MIDTRANS_IS_PRODUCTION="false"
```

---

## 10. Catatan Teknis Penting

> [!IMPORTANT]
> **Prisma Client Cache Bug**: Field `hasAttended`, `attendedAt`, `paxAllocated` di model `Guest` dan model `SystemSetting` sering tidak dikenali oleh Prisma typed API karena DLL process terkunci di Windows development. **Semua query yang melibatkan field-field ini WAJIB menggunakan raw SQL** via `prisma.$queryRawUnsafe()` / `prisma.$executeRawUnsafe()`.

> [!WARNING]
> **Guest slugToken**: Kode QR tamu di undangan (`CoverScreen.tsx`) harus diambil dari `invitation.guests[]` (response API `GET /api/invitations/:slug`), bukan di-generate ulang secara lokal. Jika generate lokal, kode akan berbeda dengan yang ada di meja check-in.

> [!TIP]
> **Video Kamera (CheckInPage)**: Video element hanya di-render setelah `isCameraActive=true`. Karena itu, `srcObject` harus di-set via `useEffect(() => {...}, [isCameraActive])` bukan langsung di fungsi `startCamera()`. Video element juga harus punya atribut `autoPlay`.

---

## 11. Scripts NPM

```bash
npm run dev          # Jalankan frontend (Vite :3000) + backend (Express :8000) bersamaan
npm run build        # Build client (Vite) + server (tsc)
npm start            # db push + jalankan dist-server (production)
npm run db:push      # Sync schema Prisma → database (tanpa generate)
npm run db:seed      # Jalankan seed data awal
npm run db:studio    # Buka Prisma Studio (GUI database)
```

---

## 12. Deployment (Koyeb)

```
Build command: npm install && npm run build
Start command: npm start
             └─► prisma db push --skip-generate && node dist-server/server/src/index.js
Port: 8000
Health check: GET /health
```

File terkait: `Dockerfile`, `Procfile`

---

## 13. Alur Data Utama

```mermaid
flowchart TD
    A["Admin membuat undangan\n/admin"] --> B["Sistem generate slug unik\nmisal: reza-dan-nisa"]
    B --> C["Admin tambah daftar tamu\n+ generate slugToken per tamu"]
    C --> D["WA Generator: buat link personal\n/:slug?to=Budi&code=QR-BUDI-REZA"]
    D --> E["Tamu klik link undangan\n/:slug?to=Budi"]
    E --> F["CoverScreen: sambut tamu\ndengan nama + QR Tiket"]
    F --> G["Hari H: Tamu tiba\nPertugas buka /check-in/:slug"]
    G --> H{Scan QR}
    H -->|Kamera / barcode gun| I["POST /api/guests/verify-qr"]
    H -->|Manual| J["Cari nama di tabel\n→ toggle hadir"]
    I --> K["Mark hasAttended=true\nBeep sukses 🎵"]
    K --> L["Stats real-time update\nCounter hadir bertambah"]
```

---

*Dokumen ini dihasilkan otomatis dari source code aktual NikahLink. Update setiap kali ada perubahan arsitektur signifikan.*
lah m