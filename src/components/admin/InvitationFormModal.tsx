'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Plus, Trash2, Palette, Sparkles, Music, CreditCard, Heart } from 'lucide-react';
import { InvitationData, ThemeId } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { FileUploadInput } from '@/components/ui/FileUploadInput';
import { GalleryUploader } from '@/components/admin/GalleryUploader';
import { CustomSelect } from '@/components/ui/CustomSelect';

interface InvitationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<InvitationData>) => Promise<void>;
  initialData?: InvitationData | null;
}

export function InvitationFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: InvitationFormModalProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'couples' | 'events' | 'greeting' | 'bank' | 'media'>('general');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState<Partial<InvitationData>>({
    slug: '',
    themeId: 'rustic',
    packageType: 'premium',
    isActive: true,
    heroTitle: 'The Wedding Of',
    greetingTitle: 'Bismillahirrahmanirrahim',
    greetingText: 'Maha Suci Allah SWT yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, perkenankanlah kami merangkaikan kasih sayang yang Kau ciptakan dalam ikatan pernikahan suci.',
    closingText: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kedua mempelai.',
    groomName: '',
    groomFullName: '',
    groomParents: '',
    groomInstagram: '',
    groomPhoto: '',
    brideName: '',
    brideFullName: '',
    brideParents: '',
    brideInstagram: '',
    bridePhoto: '',
    akadTitle: 'Akad Nikah',
    akadDate: new Date().toISOString().split('T')[0],
    akadTime: '08.00 - 10.00 WIB',
    akadLocation: 'Masjid Agung Al-Azhar',
    akadAddress: 'Kebayoran Baru, Jakarta Selatan',
    akadMapUrl: '',
    resepTitle: 'Resepsi Pernikahan',
    resepDate: new Date().toISOString().split('T')[0],
    resepTime: '11.00 - 14.00 WIB',
    resepLocation: 'Grand Ballroom Hotel Mulia',
    resepAddress: 'Gelora, Senayan, Jakarta Pusat',
    resepMapUrl: '',
    dressCode: 'Batik / Formal / Pastel Colors',
    streamingUrl: '',
    musicUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=beautiful-wedding-piano-113264.mp3',
    coverImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200',
    videoUrl: '',
    quoteText: 'Dan di antara tanda-tanda (kebesaran-Nya) ialah Dia menciptakan pasangan-pasangan untukmu...',
    quoteSource: 'QS. Ar-Rum: 21',
    qrisImageUrl: '',
    giftRecipient: '',
    giftPhone: '',
    giftAddress: '',
    galleryImages: [],
    bankAccounts: [
      { bankName: 'Bank BCA', accountNumber: '8830192831', holderName: 'Romeo' }
    ],
    loveStory: [
      { year: '2023', title: 'Pertemuan Pertama', content: 'Pertama kali saling berkenalan.' }
    ],
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        ...initialData,
        akadDate: initialData.akadDate ? new Date(initialData.akadDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        resepDate: initialData.resepDate ? new Date(initialData.resepDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      });
    } else {
      setForm({
        slug: '',
        themeId: 'rustic',
        packageType: 'premium',
        isActive: true,
        heroTitle: 'The Wedding Of',
        greetingTitle: 'Bismillahirrahmanirrahim',
        greetingText: 'Maha Suci Allah SWT yang telah menciptakan makhluk-Nya berpasang-pasangan...',
        closingText: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami...',
        groomName: '',
        groomFullName: '',
        groomParents: '',
        brideName: '',
        brideFullName: '',
        brideParents: '',
        akadTitle: 'Akad Nikah',
        akadDate: new Date().toISOString().split('T')[0],
        akadTime: '08.00 - 10.00 WIB',
        akadLocation: '',
        akadAddress: '',
        resepTitle: 'Resepsi Pernikahan',
        resepDate: new Date().toISOString().split('T')[0],
        resepTime: '11.00 - 14.00 WIB',
        resepLocation: '',
        resepAddress: '',
        dressCode: '',
        streamingUrl: '',
        musicUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=beautiful-wedding-piano-113264.mp3',
        coverImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200',
        videoUrl: '',
        galleryImages: [],
        bankAccounts: [{ bankName: 'Bank BCA', accountNumber: '', holderName: '' }],
        loveStory: [],
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl sm:rounded-3xl modal-slide-up sm:modal-slide-up-none sm:max-w-4xl w-full max-h-[92dvh] sm:max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="p-2 sm:p-3 rounded-2xl bg-amber-500/20 text-amber-400 shrink-0">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-xl font-bold font-serif truncate">
                  {initialData ? `Edit: ${initialData.slug}` : 'Buat Undangan Klien Baru'}
                </h2>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Kelola tema, foto pengantin, musik, galeri, dan rekening digital
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full">
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-800 px-4 sm:px-6 bg-slate-950/50 overflow-x-auto custom-scrollbar shrink-0">
            {[
              { id: 'general', label: 'Umum & Tema', icon: Palette },
              { id: 'couples', label: 'Data Pengantin', icon: Heart },
              { id: 'greeting', label: 'Teks & Sambutan', icon: Sparkles },
              { id: 'events', label: 'Jadwal Acara & Live', icon: Sparkles },
              { id: 'bank', label: 'Amplop & Kado Fisik', icon: CreditCard },
              { id: 'media', label: 'Musik, Video & Galeri', icon: Music },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-3.5 px-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-amber-400 text-amber-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">URL Slug Undangan *</label>
                    <input
                      type="text"
                      required
                      value={form.slug || ''}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      placeholder="contoh: romeo-juliet"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                    <p className="text-[10px] text-slate-400">Link undangan: app.com/[slug]</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Paket Langganan</label>
                    <CustomSelect
                      options={[
                        { value: 'basic', label: 'Basic' },
                        { value: 'premium', label: 'Premium' },
                        { value: 'vip', label: 'VIP Exclusive' },
                      ]}
                      value={form.packageType || 'premium'}
                      onChange={(val) => setForm({ ...form, packageType: val as any })}
                    />
                  </div>
                </div>

                {/* Theme Selector Grid */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300">Pilih Desain Tema Undangan</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.values(THEMES).map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setForm({ ...form, themeId: t.id })}
                        className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                          form.themeId === t.id
                            ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/40'
                            : 'border-slate-800 bg-slate-800/50 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-white">{t.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] ${t.badgeBg}`}>
                            {t.id}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2">{t.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="isActiveToggle"
                    checked={form.isActive ?? true}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-amber-400 bg-slate-800 border-slate-700"
                  />
                  <label htmlFor="isActiveToggle" className="text-xs font-semibold text-slate-200">
                    Status Undangan Aktif (Dapat Diakses Publik)
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'couples' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Groom */}
                <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-4">
                  <h4 className="font-bold text-sm text-amber-400 flex items-center gap-2">
                    Pengantin Pria (Groom)
                  </h4>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Nama Panggilan *</label>
                    <input
                      type="text"
                      required
                      value={form.groomName || ''}
                      onChange={(e) => setForm({ ...form, groomName: e.target.value })}
                      placeholder="Romeo"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Nama Lengkap & Gelar</label>
                    <input
                      type="text"
                      value={form.groomFullName || ''}
                      onChange={(e) => setForm({ ...form, groomFullName: e.target.value })}
                      placeholder="Romeo Montague, S.T."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Nama Orang Tua</label>
                    <input
                      type="text"
                      value={form.groomParents || ''}
                      onChange={(e) => setForm({ ...form, groomParents: e.target.value })}
                      placeholder="Putra dari Bp. Montague & Ibu Montague"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Instagram Handle</label>
                    <input
                      type="text"
                      value={form.groomInstagram || ''}
                      onChange={(e) => setForm({ ...form, groomInstagram: e.target.value })}
                      placeholder="@romeo"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>

                  {/* Groom Photo Uploader */}
                  <FileUploadInput
                    label="Foto Pengantin Pria"
                    value={form.groomPhoto || ''}
                    onChange={(url) => setForm({ ...form, groomPhoto: url })}
                    category="photos"
                    type="image"
                  />
                </div>

                {/* Bride */}
                <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-4">
                  <h4 className="font-bold text-sm text-rose-400 flex items-center gap-2">
                    Pengantin Wanita (Bride)
                  </h4>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Nama Panggilan *</label>
                    <input
                      type="text"
                      required
                      value={form.brideName || ''}
                      onChange={(e) => setForm({ ...form, brideName: e.target.value })}
                      placeholder="Juliet"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Nama Lengkap & Gelar</label>
                    <input
                      type="text"
                      value={form.brideFullName || ''}
                      onChange={(e) => setForm({ ...form, brideFullName: e.target.value })}
                      placeholder="Juliet Capulet, M.B.A."
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Nama Orang Tua</label>
                    <input
                      type="text"
                      value={form.brideParents || ''}
                      onChange={(e) => setForm({ ...form, brideParents: e.target.value })}
                      placeholder="Putri dari Bp. Capulet & Ibu Capulet"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Instagram Handle</label>
                    <input
                      type="text"
                      value={form.brideInstagram || ''}
                      onChange={(e) => setForm({ ...form, brideInstagram: e.target.value })}
                      placeholder="@juliet"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>

                  {/* Bride Photo Uploader */}
                  <FileUploadInput
                    label="Foto Pengantin Wanita"
                    value={form.bridePhoto || ''}
                    onChange={(url) => setForm({ ...form, bridePhoto: url })}
                    category="photos"
                    type="image"
                  />
                </div>
              </div>
            )}

            {activeTab === 'greeting' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Judul Subtitle Cover / Hero</label>
                    <input
                      type="text"
                      value={form.heroTitle || ''}
                      onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                      placeholder="The Wedding Of / Walimatul Ursy"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Judul Salam Pembuka</label>
                    <input
                      type="text"
                      value={form.greetingTitle || ''}
                      onChange={(e) => setForm({ ...form, greetingTitle: e.target.value })}
                      placeholder="Bismillahirrahmanirrahim / Assalamu'alaikum"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Paragraf Teks Sambutan / Pembuka</label>
                  <textarea
                    rows={3}
                    value={form.greetingText || ''}
                    onChange={(e) => setForm({ ...form, greetingText: e.target.value })}
                    placeholder="Maha Suci Allah SWT yang telah menciptakan makhluk-Nya berpasang-pasangan..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Teks Penutup & Ucapan Terima Kasih</label>
                  <textarea
                    rows={3}
                    value={form.closingText || ''}
                    onChange={(e) => setForm({ ...form, closingText: e.target.value })}
                    placeholder="Merupakan suatu kehormatan dan kebahagiaan bagi kami..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Teks Ayat / Kutipan Cinta (Quote)</label>
                    <textarea
                      rows={2}
                      value={form.quoteText || ''}
                      onChange={(e) => setForm({ ...form, quoteText: e.target.value })}
                      placeholder="Dan di antara tanda-tanda kebesaran-Nya..."
                      className="w-full px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Sumber Kutipan</label>
                    <input
                      type="text"
                      value={form.quoteSource || ''}
                      onChange={(e) => setForm({ ...form, quoteSource: e.target.value })}
                      placeholder="QS. Ar-Rum: 21"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'events' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Akad */}
                  <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700 space-y-3">
                    <h4 className="font-bold text-sm text-amber-400">Sesi Acara 1 (Akad / Pemberkatan)</h4>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Judul Sesi Acara 1</label>
                      <input
                        type="text"
                        value={form.akadTitle || 'Akad Nikah'}
                        onChange={(e) => setForm({ ...form, akadTitle: e.target.value })}
                        placeholder="Akad Nikah / Pemberkatan"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Tanggal Akad</label>
                      <input
                        type="date"
                        value={form.akadDate || ''}
                        onChange={(e) => setForm({ ...form, akadDate: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Waktu / Jam Akad</label>
                      <input
                        type="text"
                        value={form.akadTime || ''}
                        onChange={(e) => setForm({ ...form, akadTime: e.target.value })}
                        placeholder="08.00 - 10.00 WIB"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Nama Tempat / Gedung</label>
                      <input
                        type="text"
                        value={form.akadLocation || ''}
                        onChange={(e) => setForm({ ...form, akadLocation: e.target.value })}
                        placeholder="Masjid Agung Al-Azhar"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Alamat Lengkap</label>
                      <textarea
                        rows={2}
                        value={form.akadAddress || ''}
                        onChange={(e) => setForm({ ...form, akadAddress: e.target.value })}
                        placeholder="Jl. Sisingamangaraja No.1..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  {/* Resepsi */}
                  <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700 space-y-3">
                    <h4 className="font-bold text-sm text-rose-400">Sesi Acara 2 (Resepsi / Pesta)</h4>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Judul Sesi Acara 2</label>
                      <input
                        type="text"
                        value={form.resepTitle || 'Resepsi Pernikahan'}
                        onChange={(e) => setForm({ ...form, resepTitle: e.target.value })}
                        placeholder="Resepsi Pernikahan / Wedding Party"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Tanggal Resepsi</label>
                      <input
                        type="date"
                        value={form.resepDate || ''}
                        onChange={(e) => setForm({ ...form, resepDate: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Waktu / Jam Resepsi</label>
                      <input
                        type="text"
                        value={form.resepTime || ''}
                        onChange={(e) => setForm({ ...form, resepTime: e.target.value })}
                        placeholder="11.00 - 14.00 WIB"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Nama Tempat / Gedung</label>
                      <input
                        type="text"
                        value={form.resepLocation || ''}
                        onChange={(e) => setForm({ ...form, resepLocation: e.target.value })}
                        placeholder="Hotel Mulia Jakarta"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Alamat Lengkap</label>
                      <textarea
                        rows={2}
                        value={form.resepAddress || ''}
                        onChange={(e) => setForm({ ...form, resepAddress: e.target.value })}
                        placeholder="Jl. Asia Afrika Senayan..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Dress Code & Streaming */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-800/30 border border-slate-800">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Informasi Dress Code / Pakaian</label>
                    <input
                      type="text"
                      value={form.dressCode || ''}
                      onChange={(e) => setForm({ ...form, dressCode: e.target.value })}
                      placeholder="Batik / Formal / Pastel Colors"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Link Live Streaming (YouTube / Zoom)</label>
                    <input
                      type="url"
                      value={form.streamingUrl || ''}
                      onChange={(e) => setForm({ ...form, streamingUrl: e.target.value })}
                      placeholder="https://youtube.com/live/..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'bank' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">Daftar Rekening Bank & Digital Envelope</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          bankAccounts: [...(form.bankAccounts || []), { bankName: 'Bank BCA', accountNumber: '', holderName: '' }],
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-semibold flex items-center gap-1 hover:bg-amber-500/30"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Rekening
                    </button>
                  </div>

                  {form.bankAccounts?.map((acc, index) => (
                    <div key={index} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 space-y-3">
                      <div className="flex flex-wrap gap-3 items-end">
                        <div className="flex-1 min-w-[140px] space-y-1">
                          <label className="text-[10px] text-slate-400">Nama Bank / e-Wallet</label>
                          <input
                            type="text"
                            value={acc.bankName}
                            onChange={(e) => {
                              const updated = [...(form.bankAccounts || [])];
                              updated[index].bankName = e.target.value;
                              setForm({ ...form, bankAccounts: updated });
                            }}
                            placeholder="BCA / Mandiri / GoPay"
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>

                        <div className="flex-1 min-w-[140px] space-y-1">
                          <label className="text-[10px] text-slate-400">Nomor Rekening</label>
                          <input
                            type="text"
                            value={acc.accountNumber}
                            onChange={(e) => {
                              const updated = [...(form.bankAccounts || [])];
                              updated[index].accountNumber = e.target.value;
                              setForm({ ...form, bankAccounts: updated });
                            }}
                            placeholder="8830192831"
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>

                        <div className="flex-1 min-w-[140px] space-y-1">
                          <label className="text-[10px] text-slate-400">Atas Nama (Holder)</label>
                          <input
                            type="text"
                            value={acc.holderName}
                            onChange={(e) => {
                              const updated = [...(form.bankAccounts || [])];
                              updated[index].holderName = e.target.value;
                              setForm({ ...form, bankAccounts: updated });
                            }}
                            placeholder="Romeo Montague"
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const updated = form.bankAccounts?.filter((_, i) => i !== index);
                            setForm({ ...form, bankAccounts: updated });
                          }}
                          className="p-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* QRIS Upload */}
                      <div className="pt-2 border-t border-slate-700/50">
                        <FileUploadInput
                          label="Kode QRIS (Opsional)"
                          value={acc.qrisUrl || ''}
                          onChange={(url) => {
                            const updated = [...(form.bankAccounts || [])];
                            updated[index].qrisUrl = url;
                            setForm({ ...form, bankAccounts: updated });
                          }}
                          category="qris"
                          type="image"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Physical Gift Recipient Information */}
                <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-4 pt-4">
                  <h4 className="font-bold text-sm text-amber-400">Alamat Pengiriman Kado Fisik</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Nama Penerima Kado</label>
                      <input
                        type="text"
                        value={form.giftRecipient || ''}
                        onChange={(e) => setForm({ ...form, giftRecipient: e.target.value })}
                        placeholder="Juliet Capulet"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-400">Nomor Telepon Penerima</label>
                      <input
                        type="text"
                        value={form.giftPhone || ''}
                        onChange={(e) => setForm({ ...form, giftPhone: e.target.value })}
                        placeholder="081234567890"
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Alamat Lengkap Pengiriman Kado</label>
                    <textarea
                      rows={2}
                      value={form.giftAddress || ''}
                      onChange={(e) => setForm({ ...form, giftAddress: e.target.value })}
                      placeholder="Jl. Raya Kebayoran Baru No. 12, Jakarta Selatan"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'media' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Music Upload */}
                  <FileUploadInput
                    label="Musik Latar Belakang (.mp3)"
                    value={form.musicUrl || ''}
                    onChange={(url) => setForm({ ...form, musicUrl: url })}
                    category="music"
                    type="audio"
                    hint="Lagu mp3 diputar otomatis saat penerima membuka undangan"
                  />

                  {/* Cover Image Upload */}
                  <FileUploadInput
                    label="Foto Sampul (Cover Image)"
                    value={form.coverImageUrl || ''}
                    onChange={(url) => setForm({ ...form, coverImageUrl: url })}
                    category="cover"
                    type="image"
                    hint="Foto latar belakang sampul utama pembuka undangan"
                  />
                </div>

                {/* Pre-wedding Video YouTube Embed */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Link Video Pre-wedding (YouTube Embed URL)</label>
                  <input
                    type="url"
                    value={form.videoUrl || ''}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/embed/..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                  <p className="text-[10px] text-slate-400">Format: https://www.youtube.com/embed/VIDEO_ID</p>
                </div>

                {/* Gallery Uploader */}
                <div className="pt-4 border-t border-slate-800">
                  <GalleryUploader
                    galleryImages={form.galleryImages || []}
                    onChange={(images) => setForm({ ...form, galleryImages: images })}
                  />
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 flex items-center gap-2 shadow-lg"
              >
                <Save className="w-4 h-4" />
                Simpan Undangan
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

