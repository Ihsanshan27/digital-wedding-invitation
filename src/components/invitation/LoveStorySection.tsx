'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';

interface LoveStorySectionProps {
  invitation: InvitationData;
}

export function LoveStorySection({ invitation }: LoveStorySectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const stories = invitation.loveStory || [];

  if (stories.length === 0) return null;

  return (
    <section className="py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-2"
        >
          <span className={`text-xs uppercase tracking-widest font-semibold ${theme.textSecondary}`}>
            Perjalanan Cinta
          </span>
          <h2 className={`text-3xl sm:text-5xl font-serif font-bold ${theme.textPrimary}`}>
            Kisah Kami
          </h2>
        </motion.div>

        <div className="relative border-l-2 border-amber-500/30 ml-4 sm:ml-32 space-y-8 pl-6 sm:pl-8">
          {stories.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative group"
            >
              {/* Node Icon */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-white shadow-lg">
                <Heart className="w-3.5 h-3.5 fill-current" />
              </div>

              {/* Year label on left for larger screens */}
              <div className="hidden sm:block absolute -left-36 top-1 text-right w-24 font-bold text-sm tracking-wider text-amber-500">
                {item.year}
              </div>

              <div className={`p-6 rounded-2xl ${theme.cardBg} space-y-2 shadow-lg transition-transform hover:-translate-y-1`}>
                <span className="sm:hidden inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-500 mb-1">
                  {item.year}
                </span>
                <h3 className={`text-lg font-serif font-bold ${theme.textPrimary}`}>
                  {item.title}
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${theme.textSecondary}`}>
                  {item.content}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
