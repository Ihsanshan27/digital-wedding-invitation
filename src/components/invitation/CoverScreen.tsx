'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MailOpen, Heart } from 'lucide-react';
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
          <span className="text-amber-300 font-serif italic">&</span>{' '}
          <InlineEditableText field="brideName" value={brideName as string} placeholder="Nama Panggilan Wanita">
            {brideName as string}
          </InlineEditableText>
        </motion.h1>

        {guestName && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-6 p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/20 text-white shadow-xl"
          >
            <p className="text-xs uppercase tracking-wider text-slate-300">Kepada Yth. Bapak/Ibu/Saudara/i:</p>
            <h2 className="text-xl font-bold mt-1 text-amber-300">{guestName}</h2>
            <p className="text-xs text-slate-300 italic mt-1">Di Tempat</p>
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
    </motion.div>
  );
}
