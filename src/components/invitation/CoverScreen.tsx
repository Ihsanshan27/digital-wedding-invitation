import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MailOpen, Heart, QrCode, X } from 'lucide-react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { InlineEditableText } from '@/components/invitation/InlineEditableText';

interface CoverScreenProps {
  invitation: InvitationData;
  guestName?: string;
  onOpen: () => void;
}

export function CoverScreen({ invitation, guestName, onOpen }: CoverScreenProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const { editedData, isEditMode } = useInlineEdit();
  const [showQrModal, setShowQrModal] = useState(false);

  // Ambil token dari query param URL
  const urlParams = new URLSearchParams(window.location.search);
  const codeFromUrl = urlParams.get('code');

  // Cari data tamu di daftar guests undangan berdasarkan nama (case-insensitive) atau kode
  const matchedGuest = (invitation.guests || []).find((g: any) => {
    if (codeFromUrl && (g.slugToken === codeFromUrl || g.id === codeFromUrl)) return true;
    if (guestName && g.name && g.name.trim().toLowerCase() === guestName.trim().toLowerCase()) return true;
    return false;
  });

  // Prioritaskan kode resmi dari database, jika tidak ada fallback ke URL code / format QR
  const guestCode =
    matchedGuest?.slugToken ||
    codeFromUrl ||
    (guestName ? 'QR-' + guestName.replace(/\s+/g, '-').toUpperCase() : null);

  const resolve = <K extends keyof InvitationData>(field: K) =>
    (field in editedData ? editedData[field] : invitation[field]) as InvitationData[K];

  const heroTitle = resolve('heroTitle');
  const groomName = resolve('groomName');
  const brideName = resolve('brideName');
  const coverImageUrl = resolve('coverImageUrl');

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: '-100%' }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className={`fixed inset-0 z-50 flex flex-col justify-between items-center text-center p-6 sm:p-10 ${theme.coverBg}`}
      style={{
        backgroundImage: coverImageUrl
          ? `linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.75)), url(${coverImageUrl})`
          : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="pt-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase bg-white/10 backdrop-blur-md border border-white/20 text-amber-200 mb-4"
        >
          <Heart className="w-3.5 h-3.5 fill-amber-300 text-amber-300 animate-pulse" />
          The Wedding Invitation
        </motion.div>
        <p className="text-sm uppercase tracking-widest text-slate-200">
          <InlineEditableText field="heroTitle" value={heroTitle as string} placeholder="Walimatul Ursy / The Wedding Of">
            {(heroTitle as string) || 'Walimatul Ursy'}
          </InlineEditableText>
        </p>
      </div>

      <div className="my-auto space-y-4 max-w-lg">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className={`text-4xl sm:text-6xl ${theme.fontHeading} font-bold tracking-tight drop-shadow-md text-white`}
        >
          <InlineEditableText field="groomName" value={groomName as string} placeholder="Nama Panggilan Pria">
            {groomName as string}
          </InlineEditableText>{' '}
          <span className="text-amber-300 font-serif italic">&amp;</span>{' '}
          <InlineEditableText field="brideName" value={brideName as string} placeholder="Nama Panggilan Wanita">
            {brideName as string}
          </InlineEditableText>
        </motion.h1>

        {guestName && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-6 p-4 rounded-2xl bg-black/50 backdrop-blur-md border border-white/20 text-white shadow-xl space-y-2"
          >
            <p className="text-xs uppercase tracking-wider text-slate-300">Kepada Yth. Bapak/Ibu/Saudara/i:</p>
            <h2 className="text-xl font-bold text-amber-300">{guestName}</h2>
            <p className="text-xs text-slate-300 italic">Di Tempat</p>

            {guestCode && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQrModal(true);
                }}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-amber-400" />
                <span>Lihat QR Code Tiket Masuk</span>
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* Cover Image edit hint */}
      {isEditMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute top-4 right-4 z-10"
        >
          <InlineEditableText
            field="coverImageUrl"
            value={coverImageUrl as string}
            editType="url"
            placeholder="https://... (URL foto cover)"
          >
            <span className="px-3 py-1.5 rounded-full bg-amber-500/90 text-slate-950 text-[10px] font-bold shadow-lg cursor-pointer whitespace-nowrap">
              🖼️ Ganti Foto Cover
            </span>
          </InlineEditableText>
        </motion.div>
      )}

      <div className="pb-8 w-full max-w-xs">
        {!isEditMode && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpen}
            className={`w-full py-3.5 px-6 rounded-full flex items-center justify-center gap-3 shadow-xl text-base font-semibold tracking-wide transition-all ${theme.buttonBg} ${theme.buttonText}`}
          >
            <MailOpen className="w-5 h-5 animate-bounce" />
            Buka Undangan
          </motion.button>
        )}
        {isEditMode && (
          <p className="text-xs text-amber-200/80 text-center italic">
            Mode Edit Aktif — Tombol buka undangan disembunyikan
          </p>
        )}
        {!isEditMode && (
          <p className="text-xs text-slate-300/80 mt-3 italic">
            *Klik untuk membuka undangan &amp; memutar musik
          </p>
        )}
      </div>

      {/* Modal QR Code Tiket Masuk Tamu */}
      {showQrModal && (
        <div
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-5 text-center shadow-2xl animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest font-mono">
                Tiket Masuk Resepsi
              </span>
              <button
                onClick={() => setShowQrModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">{guestName}</h3>
              <p className="text-xs text-slate-400">
                Tunjukkan QR Code ini kepada penerima tamu di lokasi acara
              </p>
            </div>

            {/* QR Code Generated Image via API */}
            <div className="p-4 rounded-2xl bg-white w-48 h-48 mx-auto flex items-center justify-center shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  guestCode || ''
                )}`}
                alt="QR Code Tamu"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-amber-300 font-bold tracking-wider">
              {guestCode}
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
