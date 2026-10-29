'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { InvitationData, ThemeId } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { InvitationRenderer } from '@/components/invitation/InvitationRenderer';
import { FileUploadInput } from '@/components/ui/FileUploadInput';
import { GalleryUploader } from '@/components/admin/GalleryUploader';
import {
  Smartphone,
  Monitor,
  Save,
  ArrowLeft,
  ExternalLink,
  Loader2,
  Palette,
  Heart,
  Sparkles,
  CreditCard,
  Music,
  Plus,
  Trash2,
  BookOpen,
  Calendar,
  CheckCircle2,
  RefreshCw,
  Eye
} from 'lucide-react';
import Link from 'next/link';

function BuilderContent() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const slug = params?.slug as string;

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // 'editor' = show form panel on mobile, 'preview' = show preview panel on mobile
  const [mobilePanel, setMobilePanel] = useState<'editor' | 'preview'>('editor');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [activeTab, setActiveTab] = useState<'general' | 'couples' | 'greeting' | 'events' | 'bank' | 'media' | 'story'>('general');

  const fetchInvitation = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/invitations/${slug}`);
      if (!res.ok) throw new Error('Undangan tidak ditemukan');
      const data = await res.json();
      setInvitation(data);
    } catch (err: any) {
      showToast(err.message || 'Gagal memuat data undangan', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) fetchInvitation();
  }, [slug]);

  const handleSave = async () => {
    if (!invitation) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/invitations/${invitation.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invitation),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Gagal menyimpan perubahan');
      }
      showToast('Perubahan undangan berhasil disimpan!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Terjadi kesalahan saat menyimpan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
        <p className="text-xs text-slate-400">Memuat Live Builder...</p>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h2 className="text-xl font-bold font-serif text-rose-400">Undangan Tidak Ditemukan</h2>
        <Link href="/client-portal" className="px-4 py-2 bg-slate-800 rounded-xl text-xs">
          Kembali ke Portal Klien
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'Tema', icon: Palette },
    { id: 'couples', label: 'Mempelai', icon: Heart },
    { id: 'greeting', label: 'Teks', icon: Sparkles },
    { id: 'events', label: 'Acara', icon: Calendar },
    { id: 'bank', label: 'Amplop', icon: CreditCard },
    { id: 'media', label: 'Media', icon: Music },
    { id: 'story', label: 'Cerita', icon: BookOpen },
  ];

  return (
    <div className="h-[100dvh] bg-slate-950 text-slate-100 flex flex-col font-sans overflow-hidden">

      {/* ── TOP HEADER ── */}
      <header className="bg-slate-900 border-b border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0" style={{ height: '56px' }}>
        {/* Left: Back + Title */}
        <div className="flex items-center gap-2 min-w-0">
          <Link href="/client-portal" className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <h1 className="text-xs sm:text-sm font-bold text-white font-serif truncate">
                <span className="hidden sm:inline">Live Builder: </span>{invitation.groomName} & {invitation.brideName}
              </h1>
            </div>
          </div>
        </div>

        {/* Center: Desktop viewport switcher (md+) */}
        <div className="hidden md:flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button onClick={() => setDeviceMode('mobile')} className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${deviceMode === 'mobile' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}>
            <Smartphone className="w-3.5 h-3.5" /> Mobile
          </button>
          <button onClick={() => setDeviceMode('desktop')} className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${deviceMode === 'desktop' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}>
            <Monitor className="w-3.5 h-3.5" /> Desktop
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link href={`/${invitation.slug}`} target="_blank" className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1.5 text-xs font-semibold transition">
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Preview</span>
          </Link>
          <button onClick={handleSave} disabled={saving} className="px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow transition">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span className="hidden sm:inline">Simpan</span>
          </button>
        </div>
      </header>

      {/* ── MOBILE PANEL TOGGLE ── only visible on < md */}
      <div className="md:hidden flex bg-slate-950 border-b border-slate-800 shrink-0">
        <button
          onClick={() => setMobilePanel('editor')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition ${mobilePanel === 'editor' ? 'text-amber-400 border-b-2 border-amber-400 bg-amber-500/5' : 'text-slate-500'}`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Editor Form
        </button>
        <button
          onClick={() => setMobilePanel('preview')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition ${mobilePanel === 'preview' ? 'text-amber-400 border-b-2 border-amber-400 bg-amber-500/5' : 'text-slate-500'}`}
        >
          <Eye className="w-3.5 h-3.5" /> Preview
        </button>
      </div>

      {/* ── MAIN WORKSPACE ── */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>

        {/* LEFT PANEL: Form Editor */}
        <div className={`
          bg-slate-900 border-r border-slate-800 flex flex-col shrink-0
          w-full md:w-[460px] lg:w-[510px]
          md:flex
          ${mobilePanel === 'editor' ? 'flex' : 'hidden md:flex'}
        `} style={{ minHeight: 0 }}>

          {/* Tab Bar */}
          <div className="flex border-b border-slate-800 bg-slate-950/60 overflow-x-auto shrink-0" style={{ scrollbarWidth: 'none' }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2.5 px-2 sm:px-3 text-[11px] sm:text-xs font-semibold flex items-center gap-1 border-b-2 transition whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'border-amber-400 text-amber-400 bg-amber-500/5'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Form Content */}
          <div className="overflow-y-auto flex-1 p-4 space-y-4 custom-scrollbar" style={{ minHeight: 0 }}>

            {/* ── TAB: GENERAL ── */}
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-2">Pilih Desain Tema</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(THEMES).map((t) => (
                      <div key={t.id} onClick={() => setInvitation({ ...invitation, themeId: t.id })}
                        className={`p-3 rounded-xl border cursor-pointer transition ${invitation.themeId === t.id ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/30' : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-white">{t.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] ${t.badgeBg}`}>{t.id}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">{t.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">URL Slug</label>
                  <input type="text" value={invitation.slug} onChange={(e) => setInvitation({ ...invitation, slug: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-400 font-mono font-bold" />
                </div>
              </div>
            )}

            {/* ── TAB: COUPLES ── */}
            {activeTab === 'couples' && (
              <div className="space-y-4">
                {[
                  { label: '👨 Pengantin Pria', color: 'text-amber-400', nameKey: 'groomName', fullKey: 'groomFullName', parentsKey: 'groomParents', photoKey: 'groomPhoto' },
                  { label: '👩 Pengantin Wanita', color: 'text-rose-400', nameKey: 'brideName', fullKey: 'brideFullName', parentsKey: 'brideParents', photoKey: 'bridePhoto' },
                ].map((p) => (
                  <div key={p.nameKey} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                    <h4 className={`font-bold text-xs ${p.color} uppercase tracking-wider`}>{p.label}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-1">Nama Panggilan</label>
                        <input type="text" value={(invitation as any)[p.nameKey] || ''} onChange={(e) => setInvitation({ ...invitation, [p.nameKey]: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-1">Nama Lengkap</label>
                        <input type="text" value={(invitation as any)[p.fullKey] || ''} onChange={(e) => setInvitation({ ...invitation, [p.fullKey]: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Nama Orang Tua</label>
                      <input type="text" value={(invitation as any)[p.parentsKey] || ''} onChange={(e) => setInvitation({ ...invitation, [p.parentsKey]: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                    </div>
                    <FileUploadInput label={`Foto ${p.label.replace(/👨|👩/g, '').trim()}`} value={(invitation as any)[p.photoKey] || ''} onChange={(url) => setInvitation({ ...invitation, [p.photoKey]: url })} category="photos" type="image" />
                  </div>
                ))}
              </div>
            )}

            {/* ── TAB: GREETING ── */}
            {activeTab === 'greeting' && (
              <div className="space-y-3">
                {[
                  { label: 'Judul Cover / Hero', key: 'heroTitle', placeholder: 'The Wedding Of' },
                  { label: 'Judul Salam Pembuka', key: 'greetingTitle', placeholder: 'Bismillahirrahmanirrahim' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">{f.label}</label>
                    <input type="text" value={(invitation as any)[f.key] || ''} placeholder={f.placeholder}
                      onChange={(e) => setInvitation({ ...invitation, [f.key]: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white" />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Paragraf Sambutan</label>
                  <textarea rows={3} value={invitation.greetingText || ''} onChange={(e) => setInvitation({ ...invitation, greetingText: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Teks Penutup</label>
                  <textarea rows={3} value={invitation.closingText || ''} onChange={(e) => setInvitation({ ...invitation, closingText: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white" />
                </div>
              </div>
            )}

            {/* ── TAB: EVENTS ── */}
            {activeTab === 'events' && (
              <div className="space-y-3">
                {[
                  { label: 'Akad Nikah', color: 'text-amber-400', titleK: 'akadTitle', dateK: 'akadDate', locK: 'akadLocation' },
                  { label: 'Resepsi Pernikahan', color: 'text-rose-400', titleK: 'resepTitle', dateK: 'resepDate', locK: 'resepLocation' },
                ].map(ev => (
                  <div key={ev.titleK} className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                    <h4 className={`font-bold text-xs ${ev.color}`}>{ev.label}</h4>
                    <input type="text" value={(invitation as any)[ev.titleK] || ''} placeholder={`Judul: ${ev.label}`}
                      onChange={(e) => setInvitation({ ...invitation, [ev.titleK]: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                    <input type="date" value={(invitation as any)[ev.dateK] ? new Date((invitation as any)[ev.dateK]).toISOString().split('T')[0] : ''}
                      onChange={(e) => setInvitation({ ...invitation, [ev.dateK]: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                    <input type="text" value={(invitation as any)[ev.locK] || ''} placeholder="Nama Tempat / Gedung"
                      onChange={(e) => setInvitation({ ...invitation, [ev.locK]: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                  </div>
                ))}
              </div>
            )}

            {/* ── TAB: BANK ── */}
            {activeTab === 'bank' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Rekening Amplop Digital</span>
                  <button onClick={() => setInvitation({ ...invitation, bankAccounts: [...(invitation.bankAccounts || []), { bankName: 'Bank BCA', accountNumber: '', holderName: '' }] })}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-semibold flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
                {invitation.bankAccounts?.map((acc, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                    {[
                      { key: 'bankName', ph: 'Nama Bank / e-Wallet' },
                      { key: 'accountNumber', ph: 'Nomor Rekening' },
                      { key: 'holderName', ph: 'Atas Nama' },
                    ].map(f => (
                      <input key={f.key} type="text" value={(acc as any)[f.key] || ''} placeholder={f.ph}
                        onChange={(e) => { const u = [...(invitation.bankAccounts || [])]; (u[idx] as any)[f.key] = e.target.value; setInvitation({ ...invitation, bankAccounts: u }); }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* ── TAB: MEDIA ── */}
            {activeTab === 'media' && (
              <div className="space-y-4">
                <FileUploadInput label="Musik Latar (.mp3)" value={invitation.musicUrl || ''} onChange={(url) => setInvitation({ ...invitation, musicUrl: url })} category="music" type="audio" />
                <FileUploadInput label="Foto Sampul Cover" value={invitation.coverImageUrl || ''} onChange={(url) => setInvitation({ ...invitation, coverImageUrl: url })} category="cover" type="image" />
                <GalleryUploader galleryImages={invitation.galleryImages || []} onChange={(images) => setInvitation({ ...invitation, galleryImages: images })} />
              </div>
            )}

            {/* ── TAB: STORY ── */}
            {activeTab === 'story' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Kisah Cinta (Love Story)</span>
                  <button onClick={() => setInvitation({ ...invitation, loveStory: [...(invitation.loveStory || []), { year: '2024', title: '', content: '' }] })}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-semibold flex items-center gap-1 hover:bg-amber-500/30">
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
                {!invitation.loveStory?.length ? (
                  <p className="text-xs text-slate-500 italic text-center py-6">Belum ada cerita cinta ditambahkan.</p>
                ) : (
                  invitation.loveStory.map((story, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                      <div className="flex items-center gap-2">
                        <input type="text" value={story.year} placeholder="Tahun"
                          onChange={(e) => { const u = [...(invitation.loveStory || [])]; u[idx].year = e.target.value; setInvitation({ ...invitation, loveStory: u }); }}
                          className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-amber-400" />
                        <input type="text" value={story.title} placeholder="Judul Momen"
                          onChange={(e) => { const u = [...(invitation.loveStory || [])]; u[idx].title = e.target.value; setInvitation({ ...invitation, loveStory: u }); }}
                          className="flex-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                        <button onClick={() => setInvitation({ ...invitation, loveStory: invitation.loveStory?.filter((_, i) => i !== idx) })}
                          className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea rows={2} value={story.content} placeholder="Ceritakan momen indah ini..."
                        onChange={(e) => { const u = [...(invitation.loveStory || [])]; u[idx].content = e.target.value; setInvitation({ ...invitation, loveStory: u }); }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white" />
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        </div>

        {/* RIGHT PANEL: Live Preview */}
        <div className={`
          flex-1 bg-slate-950 flex flex-col items-center justify-center p-3 sm:p-5 overflow-y-auto
          ${mobilePanel === 'preview' ? 'flex' : 'hidden md:flex'}
        `} style={{ minHeight: 0 }}>
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-3">
            Pratinjau Langsung ({deviceMode === 'mobile' ? 'Mobile' : 'Desktop'})
          </p>
          <div
            className={`relative shadow-2xl overflow-hidden transition-all duration-300 ${
              deviceMode === 'mobile'
                ? 'w-full max-w-[360px] sm:max-w-[390px] rounded-[32px] sm:rounded-[44px] border-[6px] sm:border-[10px] border-slate-800 ring-1 ring-slate-700'
                : 'w-full max-w-3xl rounded-2xl border border-slate-800'
            }`}
            style={{
              height: deviceMode === 'mobile'
                ? 'min(680px, calc(100dvh - 180px))'
                : 'min(700px, calc(100dvh - 160px))',
            }}
          >
            <div className="w-full h-full overflow-y-auto custom-scrollbar bg-slate-950">
              <InvitationRenderer invitation={invitation} isPreviewMode={true} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function BuilderPage() {
  return (
    <ToastProvider>
      <BuilderContent />
    </ToastProvider>
  );
}
