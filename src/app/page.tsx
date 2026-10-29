'use client';

import React from 'react';
import Link from 'next/link';
import {
  Heart,
  Sparkles,
  ShieldCheck,
  UserCheck,
  MessageCircle,
  ExternalLink,
  Layers,
  Zap,
  CreditCard,
  QrCode,
  ArrowRight,
  PenLine,
} from 'lucide-react';
import { THEMES } from '@/lib/themes';

export default function LandingPage() {
  const demos = [
    {
      slug: 'romeo-juliet',
      groomName: 'Romeo Montague',
      brideName: 'Juliet Capulet',
      theme: THEMES['rustic'],
      sampleLink: '/romeo-juliet?to=Budi+Santoso',
      coverUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800',
    },
    {
      slug: 'reza-nisa',
      groomName: 'Reza Rahadian',
      brideName: 'Nisa Sabyan',
      theme: THEMES['elegant-gold'],
      sampleLink: '/reza-nisa?to=Siti+Rahma',
      coverUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=800',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950">
      {/* ── TOP NAVBAR ── */}
      <nav className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 shrink-0">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            </div>
            <span className="font-serif text-base sm:text-xl font-bold text-white tracking-tight leading-none truncate">
              NikahLink
              <span className="hidden sm:inline text-amber-400 text-xs font-sans font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 ml-2">
                Multi-Tenant SaaS
              </span>
            </span>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              href="/client-portal"
              className="text-xs font-semibold text-slate-300 hover:text-white transition hidden sm:flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4 text-emerald-400" />
              Portal Klien
            </Link>
            <Link
              href="/admin"
              className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 shadow-lg flex items-center gap-1.5 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Super Admin</span>
              <span className="xs:hidden">Admin</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO SECTION ── */}
      <section className="relative py-14 sm:py-20 px-4 sm:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-slate-950 to-slate-950 pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Platform Undangan Digital Masa Kini
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-white tracking-tight leading-tight">
            Multi-Tenant Digital
            <br />
            <span className="bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
              Wedding Invitation
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed px-2">
            Solusi lengkap SaaS untuk penyedia jasa undangan pernikahan digital. Buat link dinamis per klien, dukung pesan salam terpersonalisasi, kado digital QRIS, dan rekap RSVP real-time.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-3 sm:gap-4 pt-2">
            <Link
              href="/admin"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 shadow-2xl transition flex items-center justify-center gap-2"
            >
              Buka Super Admin Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/client-portal"
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-slate-900 border border-slate-700 text-white font-semibold text-sm hover:bg-slate-800 transition text-center"
            >
              Portal Mandiri Klien
            </Link>
          </div>
        </div>
      </section>

      {/* ── LIVE DEMO SHOWCASE ── */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8 sm:space-y-10">
        <div className="text-center space-y-2">
          <span className="text-xs uppercase tracking-widest font-semibold text-amber-400">
            Live Preview
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Contoh Undangan Klien Siap Pakai
          </h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto px-2">
            Klik contoh undangan di bawah untuk merasakan pengalaman pembukaan undangan lengkap dengan audio &amp; personalisasi nama tamu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {demos.map((demo) => (
            <div
              key={demo.slug}
              className="p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 sm:space-y-6 shadow-2xl flex flex-col justify-between hover:border-slate-700 transition"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={demo.coverUrl} alt={demo.slug} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold ${demo.theme.badgeBg} truncate`}>
                      {demo.theme.name}
                    </span>
                    <span className="text-[11px] font-mono text-amber-300 bg-black/60 px-2 sm:px-2.5 py-1 rounded-md shrink-0">
                      /{demo.slug}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                    {demo.groomName} &amp; {demo.brideName}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Personalisasi Tamu: <span className="text-amber-400 font-medium">?to=Budi+Santoso</span>
                  </p>
                </div>
              </div>

              <Link
                href={demo.sampleLink}
                target="_blank"
                className="w-full py-3 rounded-2xl bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm hover:bg-amber-400 flex items-center justify-center gap-2 shadow-lg transition"
              >
                <ExternalLink className="w-4 h-4" />
                Buka Undangan Demo
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRE-BUILT THEMES ── */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-slate-900/50 border-y border-slate-800">
        <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase tracking-widest font-semibold text-amber-400">
              Desain Visual
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              5 Pilihan Tema Eksklusif Presets
            </h2>
            <p className="text-xs text-slate-400">Dapat ditentukan secara independen untuk tiap slug klien</p>
          </div>

          {/* Grid — 2 cols on mobile, 3 on sm, 5 on lg */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {Object.values(THEMES).map((theme) => (
              <div
                key={theme.id}
                className={`p-4 sm:p-5 rounded-2xl ${theme.previewBg} ${theme.previewText} border border-white/10 flex flex-col justify-between shadow-xl space-y-3 sm:space-y-4`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${theme.badgeBg} block w-fit`}>
                    {theme.id}
                  </span>
                  <h3 className="font-serif font-bold text-sm sm:text-base mt-0.5">{theme.name}</h3>
                  <p className="text-[10px] sm:text-[11px] opacity-80 leading-relaxed">{theme.description}</p>
                </div>
                <div className="text-[10px] uppercase font-bold tracking-widest opacity-60">
                  Ready Preset
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES GRID ── */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-6xl mx-auto space-y-8 sm:space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">Fitur Unggulan Sistem Platform</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Diarsitekturi khusus untuk skalabilitas multi-tenant digital invitation
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              title: 'Dynamic Slug Routing',
              desc: 'Setiap klien mendapatkan URL unik (e.g. app.com/romeo-juliet) yang terisolasi sempurna.',
              icon: Layers,
            },
            {
              title: 'Guest Personalization',
              desc: 'Mendukung URL Query Params ?to=NamaTamu untuk menyapa tamu secara personal di sampul & pesan.',
              icon: UserCheck,
            },
            {
              title: 'WhatsApp Generator',
              desc: 'Sekali klik untuk menghasilkan link pesan WA otomatis lengkap dengan nama tamu & URL unik.',
              icon: MessageCircle,
            },
            {
              title: 'Amplop Digital & QRIS',
              desc: 'Fitur salin nomor rekening bank otomatis dengan notifikasi toast dan popup modal scan QRIS.',
              icon: CreditCard,
            },
            {
              title: 'Real-Time RSVP & Wishes',
              desc: 'Form konfirmasi kehadiran (Hadir/Ragu/Tidak Hadir) + animasi selebrasi efek confetti.',
              icon: Zap,
            },
            {
              title: 'Inline Quick Edit Mode',
              desc: 'Buka undangan dengan ?editMode=true lalu klik ikon ✏️ di setiap elemen untuk edit langsung.',
              icon: PenLine,
            },
          ].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl hover:border-slate-700 transition"
              >
                <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/10 text-amber-400 inline-block">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-white">{feature.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-6 sm:py-8 px-4 text-center border-t border-slate-800 text-xs text-slate-500">
        <p>© 2026 Multi-Tenant Digital Wedding Invitation Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
