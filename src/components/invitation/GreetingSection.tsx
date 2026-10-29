'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { InlineEditableText } from '@/components/invitation/InlineEditableText';

interface GreetingSectionProps {
  invitation: InvitationData;
}

export function GreetingSection({ invitation }: GreetingSectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const { editedData } = useInlineEdit();

  // Resolve live values (prefer local edits)
  const quoteText = ('quoteText' in editedData ? editedData.quoteText : invitation.quoteText) as string | null | undefined;
  const quoteSource = ('quoteSource' in editedData ? editedData.quoteSource : invitation.quoteSource) as string | null | undefined;
  const greetingTitle = ('greetingTitle' in editedData ? editedData.greetingTitle : invitation.greetingTitle) as string | null | undefined;
  const greetingText = ('greetingText' in editedData ? editedData.greetingText : invitation.greetingText) as string | null | undefined;

  return (
    <section className="py-16 px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className={`max-w-2xl mx-auto p-8 rounded-3xl ${theme.cardBg}`}
      >
        <Quote className={`w-10 h-10 mx-auto mb-4 opacity-40 ${theme.accentColor}`} />

        <p className={`text-sm sm:text-base leading-relaxed italic ${theme.textPrimary}`}>
          &ldquo;
          <InlineEditableText
            field="quoteText"
            value={quoteText}
            editType="textarea"
            placeholder="Masukkan kutipan / ayat pernikahan..."
          >
            {quoteText || 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu...'}
          </InlineEditableText>
          &rdquo;
        </p>

        {(quoteSource || true) && (
          <span className={`block mt-3 text-xs font-semibold uppercase tracking-wider ${theme.textSecondary}`}>
            {quoteSource ? '— ' : ''}
            <InlineEditableText
              field="quoteSource"
              value={quoteSource}
              placeholder="Sumber kutipan (mis: QS. Ar-Rum: 21)"
            >
              {quoteSource}
            </InlineEditableText>
          </span>
        )}

        <div className={`w-16 h-0.5 mx-auto my-6 rounded-full bg-current opacity-30 ${theme.textSecondary}`} />

        {(greetingTitle || true) && (
          <h3 className={`text-base sm:text-lg font-bold mb-2 font-serif ${theme.textPrimary}`}>
            <InlineEditableText
              field="greetingTitle"
              value={greetingTitle}
              placeholder="Judul sapaan (mis: Assalamu'alaikum Wr. Wb.)"
            >
              {greetingTitle}
            </InlineEditableText>
          </h3>
        )}

        <p className={`text-xs sm:text-sm leading-relaxed ${theme.textSecondary}`}>
          <InlineEditableText
            field="greetingText"
            value={greetingText}
            editType="textarea"
            placeholder="Teks sapaan pembuka undangan..."
          >
            {greetingText || 'Maha Suci Allah SWT yang telah menciptakan makhluk-Nya berpasang-pasangan. Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.'}
          </InlineEditableText>
        </p>
      </motion.div>
    </section>
  );
}
