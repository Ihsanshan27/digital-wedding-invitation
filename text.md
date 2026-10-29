# Role & Task
Anda adalah Senior Frontend Developer & UI/UX Designer.
Tugas Anda: Membangun aplikasi web Frontend interaktif untuk platform "Multi-Tenant Digital Wedding Invitation" menggunakan React.js + Vite yang terhubung ke Backend API Express (Port 5000).

### 🛠️ Tech Stack:
- Framework: React.js (TypeScript) + Vite
- Styling: Tailwind CSS, Lucide Icons, Framer Motion (animasi smooth scroll)
- State & Data Fetching: React Router DOM (v6+), TanStack Query (React Query), Axios
- Container: Dockerfile multi-stage (Vite build + Nginx Alpine untuk serving & SPA fallback)

---

### 📱 1. Halaman Undangan Klien Dinamis (`/:slug`) - Mobile First!
Desain halaman harus sangat mewah, anggun, dan dioptimalkan untuk tampilan smartphone (95%+ tamu membukanya via HP):
- **Guest Personalization via Query Parameter:**
  - URL contoh: `http://localhost:3000/romeo-juliet?to=Budi+Santoso`
  - Tampilkan otomatis nama tamu di bagian cover: *"Kepada Yth. Bapak/Ibu/Saudara/i: Budi Santoso"*.
- **Section & Komponen:**
  1. **Cover Modal Layar Penuh:** Foto cover, nama mempelai, nama tamu, dan tombol interaktif *"Buka Undangan"*. Ketika diklik, modal terbuka dan musik latar (background audio) langsung berputar otomatis.
  2. **Floating Music Player:** Tombol melayang di pojok layar untuk Pause/Play lagu dan animasi piringan hitam/ikon berputar saat aktif.
  3. **Profil Mempelai & Kutipan Doa:** Foto pria & wanita, nama orang tua, dan ikon Instagram.
  4. **Jadwal Acara (Akad & Resepsi):** Tanggal, jam, countdown timer mundur, tombol *"Buka Google Maps"*, dan tombol *"Tambahkan ke Kalender"*.
  5. **Love Story Timeline:** Kisah pertemuan mempelai dengan animasi scroll Framer Motion.
  6. **Galeri Foto & Video:** Grid responsif dengan popup Lightbox saat foto diklik.
  7. **Amplop Digital (Kado & Angpao):** Nomor rekening bank dengan tombol *"Salin Rekening"* (tampilkan toast notifikasi saat tersalin) dan popup gambar QRIS.
  8. **Form RSVP & Buku Tamu Interaktif:** Tamu dapat memilih konfirmasi hadir/tidak hadir, jumlah orang (pax), dan mengirim doa restu yang langsung muncul di daftar ucapan di bawahnya secara real-time.

---

### 💻 2. Super Admin Dashboard (`/admin`)
Halaman panel admin yang aman (terproteksi JWT) dengan UI bersih dan modern:
- **Halaman Login (`/login`):** Form login email & password.
- **Ringkasan Analitik:** Kartu metrik (Total Klien, Undangan Aktif, Total RSVP, Total Views).
- **CRUD Undangan:**
  - Form multi-tab/step untuk membuat & mengedit data undangan (Data Mempelai, Tanggal Acara, Galeri Foto, No Rekening, Pilihan Tema).
- **Guest List & WA Link Generator:**
  - Tambah tamu undangan dan tombol satu-klik *"Generate WhatsApp Message"* dengan link personal:
    `"Halo [Nama Tamu], kami mengundang Anda ke pernikahan kami: [URL]/:slug?to=[Nama+Tamu]"`.
  - Tabel RSVP dengan filter status kehadiran dan tombol download/export data ke CSV.

---

### 🐳 3. Dockerfile Frontend
- Buat `frontend/Dockerfile` multi-stage:
  - Stage 1: Build bundle Vite production.
  - Stage 2: Nginx Alpine untuk menyajikan file statis dan file `nginx.conf` dengan aturan:
    `try_files $uri $uri/ /index.html;` agar React Router bekerja tanpa 404 saat refresh.
- Integrasikan service `frontend` ke dalam `docker-compose.yml` utama (expose port 80/3000).

Silakan buat struktur proyek React Vite, komponen-komponennya, routing, dan integrasi API-nya sekarang!
