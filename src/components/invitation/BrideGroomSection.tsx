'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Instagram, Heart } from 'lucide-react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { InlineEditableText } from '@/components/invitation/InlineEditableText';
import { InlineEditableImage } from '@/components/invitation/InlineEditableImage';

interface BrideGroomSectionProps {
  invitation: InvitationData;
}

export function BrideGroomSection({ invitation }: BrideGroomSectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const { editedData } = useInlineEdit();

  const resolve = <K extends keyof InvitationData>(field: K) =>
    (field in editedData ? editedData[field] : invitation[field]) as InvitationData[K];

  const groomFullName = resolve('groomFullName');
  const groomParents = resolve('groomParents');
  const groomInstagram = resolve('groomInstagram');
  const groomPhoto = resolve('groomPhoto');
  const brideFullName = resolve('brideFullName');
  const brideParents = resolve('brideParents');
  const brideInstagram = resolve('brideInstagram');
  const bridePhoto = resolve('bridePhoto');

  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-2"
        >
          <span className={`text-xs uppercase tracking-widest font-semibold ${theme.textSecondary}`}>
            Mempelai Pengantin
          </span>
          <h2 className={`text-3xl sm:text-5xl font-serif font-bold ${theme.textPrimary}`}>
            Pasangan Bahagia
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Groom Profile */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className={`p-6 sm:p-8 rounded-3xl ${theme.cardBg} flex flex-col items-center text-center space-y-4 shadow-xl`}
          >
            <InlineEditableImage
              field="groomPhoto"
              src={groomPhoto}
              alt={groomFullName as string}
              wrapperClassName="relative w-40 h-40 rounded-full overflow-hidden border-4 border-amber-400/40 shadow-xl"
              imgClassName="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
              fallbackSrc="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800"
            />
            <div>
              <h3 className={`text-2xl sm:text-3xl font-serif font-bold ${theme.textPrimary}`}>
                <InlineEditableText field="groomFullName" value={groomFullName as string} placeholder="Nama Lengkap Pengantin Pria">
                  {groomFullName as string}
                </InlineEditableText>
              </h3>
              <p className={`text-xs sm:text-sm mt-2 ${theme.textSecondary}`}>
                <InlineEditableText field="groomParents" value={groomParents as string} placeholder="Putra dari Bapak ... & Ibu ...">
                  {groomParents as string}
                </InlineEditableText>
              </p>
            </div>
            {groomInstagram && (
              <a
                href={`https://instagram.com/${(groomInstagram as string).replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${theme.buttonBg} ${theme.buttonText} shadow-md transition-all hover:scale-105`}
              >
                <Instagram className="w-4 h-4" />
                {groomInstagram as string}
              </a>
            )}
            {/* Instagram field editable */}
            <p className={`text-[10px] ${theme.textSecondary} opacity-60`}>
              <InlineEditableText field="groomInstagram" value={groomInstagram as string} placeholder="@instagram_pria">
                {!groomInstagram ? '@instagram (klik ✏️ untuk atur)' : ''}
              </InlineEditableText>
            </p>
          </motion.div>

          {/* Heart Divider Icon */}
          <div className="md:hidden flex justify-center">
            <Heart className={`w-8 h-8 ${theme.accentColor} fill-current animate-pulse`} />
          </div>

          {/* Bride Profile */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className={`p-6 sm:p-8 rounded-3xl ${theme.cardBg} flex flex-col items-center text-center space-y-4 shadow-xl`}
          >
            <InlineEditableImage
              field="bridePhoto"
              src={bridePhoto}
              alt={brideFullName as string}
              wrapperClassName="relative w-40 h-40 rounded-full overflow-hidden border-4 border-amber-400/40 shadow-xl"
              imgClassName="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
              fallbackSrc="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800"
            />
            <div>
              <h3 className={`text-2xl sm:text-3xl font-serif font-bold ${theme.textPrimary}`}>
                <InlineEditableText field="brideFullName" value={brideFullName as string} placeholder="Nama Lengkap Pengantin Wanita">
                  {brideFullName as string}
                </InlineEditableText>
              </h3>
              <p className={`text-xs sm:text-sm mt-2 ${theme.textSecondary}`}>
                <InlineEditableText field="brideParents" value={brideParents as string} placeholder="Putri dari Bapak ... & Ibu ...">
                  {brideParents as string}
                </InlineEditableText>
              </p>
            </div>
            {brideInstagram && (
              <a
                href={`https://instagram.com/${(brideInstagram as string).replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${theme.buttonBg} ${theme.buttonText} shadow-md transition-all hover:scale-105`}
              >
                <Instagram className="w-4 h-4" />
                {brideInstagram as string}
              </a>
            )}
            <p className={`text-[10px] ${theme.textSecondary} opacity-60`}>
              <InlineEditableText field="brideInstagram" value={brideInstagram as string} placeholder="@instagram_wanita">
                {!brideInstagram ? '@instagram (klik ✏️ untuk atur)' : ''}
              </InlineEditableText>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
