Role: Senior Full-Stack Developer & UX Architect.
Task: Build a scalable Multi-Tenant Digital Wedding Invitation Platform (SaaS-style) where an Admin can manage all client invitations, generate new invitation links dynamically, and clients/guests get a customized invitation experience.

### 🛠️ Core Tech Stack:
- Frontend & Backend: Next.js (App Router, TypeScript)
- Database & Auth: Supabase (PostgreSQL, Row Level Security, Auth) / PostgreSQL with Prisma ORM
- Styling: Tailwind CSS, Shadcn UI, Framer Motion (smooth animations)
- Storage: Supabase Storage / Cloudinary (for photo/video upload)

---

### 🔑 Key Features & System Requirements:

#### 1. Dynamic Client Invitation Routing (Slug System)
- Dynamic route: `app/[clientSlug]/page.tsx` (e.g., `app.com/romeo-juliet`).
- Support Guest Personalization via URL Query Params:
  - Example: `app.com/romeo-juliet?to=Budi+Santoso`
  - When opened, the invitation automatically addresses "Kepada Yth. Budi Santoso".

#### 2. Super Admin Dashboard (`/admin`)
- **Dashboard Overview:** Analytics for total clients, active invitations, total RSVPs, and total guest page views.
- **Client/Event Manager (CRUD):**
  - Create new client/wedding event instantly with a form.
  - Auto-generate slug or set custom slug.
  - Controls: Enable/Disable invitation, set expiry date, set package type (Basic, Premium).
- **Theme Selector per Client:** Assign pre-built UI themes/templates (e.g., Rustic, Elegant Gold, Minimalist Floral) to a specific client slug.
- **Content Editor for Admin:** Ability to edit client details directly from the dashboard:
  - Bride & Groom info (Names, parents, Instagram handles).
  - Event Schedules (Akad/Ceremony & Resepsi/Reception) with Google Maps embeds.
  - Love Story timeline.
  - Photo/Video Gallery.
  - Bank Account / Digital Wallet info for Digital Envelopes (Angpao Digital).
- **Guest List & WA Link Generator:**
  - Import guest list (CSV / Excel or manual add).
  - One-click "Generate WhatsApp Message" button with pre-filled guest name and personalized link.

#### 3. Client Self-Service Portal (`/client-portal` - Optional/Phase 2)
- Lightweight dashboard where the client can log in to view RSVP list, read wishes/messages from guests, and download guest attendance list in CSV format.

#### 4. Frontend Invitation Page (Client View)
- Responsive, mobile-first design with smooth Framer Motion scroll animations.
- Sections included:
  1. Cover Screen with "Buka Undangan" button (triggers background music playback).
  2. Quote / Greeting Section.
  3. Bride & Groom Profile.
  4. Event Details + Countdowns + "Add to Calendar" + Google Maps Button.
  5. Interactive Love Story / Timeline.
  6. Photo & Video Gallery (Grid & Lightbox Carousel).
  7. Digital Envelope / Gift Registry (Copy account number button + QRIS popup).
  8. Interactive RSVP Form & Guestbook/Wishes Section (Real-time updates via Supabase/WebSocket).
  9. Audio Player Floating Button (Play/Pause background music).

---

### 🗄️ Database Schema Design Guidelines:

1. `profiles`: `id`, `email`, `role` ('admin', 'client'), `created_at`
2. `invitations`:
   - `id`, `user_id` (fk), `slug` (unique), `theme_id`, `is_active` (boolean)
   - `groom_name`, `groom_parents`, `bride_name`, `bride_parents`
   - `akad_date`, `akad_location`, `akad_map_url`
   - `resep_date`, `resep_location`, `resep_map_url`
   - `music_url`, `cover_image_url`, `gallery_images` (jsonb/array)
   - `bank_accounts` (jsonb array: bank_name, account_number, holder_name)
3. `guests`:
   - `id`, `invitation_id` (fk), `name`, `phone_number`, `slug_token`
4. `rsvps_and_wishes`:
   - `id`, `invitation_id` (fk), `guest_name`, `attendance_status`, `pax_count`, `wish_message`, `created_at`

---

### 🎨 Design & UX Guidelines:
- Clean, modern, mobile-first design layout (since 95%+ users open invitations on mobile).
- Smooth entry animations on scroll using Framer Motion.
- Accessible toast notifications for actions like "Nomor Rekening Berhasil Disalin".

---

### 🚀 Step-by-step Execution Plan:
1. Setup project structure, Tailwind, and Shadcn UI components.
2. Setup database schema and ORM/Supabase client connection.
3. Build the dynamic invitation renderer (`/[clientSlug]`) with dummy data first.
4. Implement URL query parameter parsing (`?to=GuestName`).
5. Build the Admin Dashboard UI and CRUD API endpoints.
6. Build the RSVP submission flow and guestbook feed.
7. Add WhatsApp share link generator tool in admin.

Please start by setting up the project structure and database schema scripts!