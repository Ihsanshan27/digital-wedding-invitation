'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, ExternalLink, CalendarPlus } from 'lucide-react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { formatDateIndonesian, generateGoogleCalendarUrl } from '@/lib/utils';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { InlineEditableText } from '@/components/invitation/InlineEditableText';

interface EventSectionProps {
  invitation: InvitationData;
}

export function EventSection({ invitation }: EventSectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const { editedData } = useInlineEdit();

  const resolve = <K extends keyof InvitationData>(field: K) =>
    (field in editedData ? editedData[field] : invitation[field]) as InvitationData[K];

  const akadTitle = resolve('akadTitle');
  const akadDate = resolve('akadDate');
  const akadTime = resolve('akadTime');
  const akadLocation = resolve('akadLocation');
  const akadAddress = resolve('akadAddress');
  const akadMapUrl = resolve('akadMapUrl');
  const resepTitle = resolve('resepTitle');
  const resepDate = resolve('resepDate');
  const resepTime = resolve('resepTime');
  const resepLocation = resolve('resepLocation');
  const resepAddress = resolve('resepAddress');
  const resepMapUrl = resolve('resepMapUrl');
  const dressCode = resolve('dressCode');
  const streamingUrl = resolve('streamingUrl');

  const targetDate = new Date(akadDate as string).getTime();

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const calendarUrl = generateGoogleCalendarUrl(
    `Pernikahan ${invitation.groomName} & ${invitation.brideName}`,
    `Acara pernikahan ${invitation.groomFullName} dan ${invitation.brideFullName}. Pasangan bahagia mengundang Anda!`,
    (akadLocation as string) + ', ' + (akadAddress as string),
    akadDate as string
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-2"
        >
          <span className={`text-xs uppercase tracking-widest font-semibold ${theme.textSecondary}`}>
            Waktu &amp; Tempat
          </span>
          <h2 className={`text-3xl sm:text-5xl font-serif font-bold ${theme.textPrimary}`}>
            Rangkaian Acara
          </h2>
        </motion.div>

        {/* Live Countdown Timer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className={`p-6 sm:p-8 rounded-3xl ${theme.cardBg} text-center space-y-6 shadow-2xl`}
        >
          <h3 className={`text-lg font-semibold tracking-wide uppercase ${theme.textSecondary}`}>
            Menghitung Hari Menuju Hari Bahagia
          </h3>
          <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
            {[
              { label: 'Hari', value: timeLeft.days },
              { label: 'Jam', value: timeLeft.hours },
              { label: 'Menit', value: timeLeft.minutes },
              { label: 'Detik', value: timeLeft.seconds },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-3 sm:p-4 rounded-2xl bg-black/10 dark:bg-white/10 border border-white/20 flex flex-col items-center justify-center shadow-inner"
              >
                <span className={`text-2xl sm:text-4xl font-bold font-mono ${theme.accentColor}`}>
                  {String(item.value).padStart(2, '0')}
                </span>
                <span className={`text-xs mt-1 uppercase font-medium ${theme.textSecondary}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-2">
            <a
              href={calendarUrl}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 py-3 px-6 rounded-full text-xs sm:text-sm font-semibold shadow-lg transition-transform hover:scale-105 ${theme.buttonBg} ${theme.buttonText}`}
            >
              <CalendarPlus className="w-4 h-4" />
              Simpan ke Google Calendar
            </a>
          </div>
        </motion.div>

        {/* Event Cards: Akad & Resepsi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Akad Nikah */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={`p-6 sm:p-8 rounded-3xl ${theme.cardBg} flex flex-col justify-between space-y-6 shadow-xl border ${theme.borderColor}`}
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400">
                <InlineEditableText field="akadTitle" value={akadTitle as string} placeholder="Akad Nikah">
                  {(akadTitle as string) || 'Akad Nikah'}
                </InlineEditableText>
              </div>

              <div className="space-y-3">
                <div className={`flex items-start gap-3 text-sm ${theme.textPrimary}`}>
                  <Calendar className={`w-5 h-5 shrink-0 ${theme.accentColor} mt-0.5`} />
                  <div>
                    <span className="font-semibold block">Tanggal</span>
                    <InlineEditableText field="akadDate" value={akadDate as string} editType="text" placeholder="YYYY-MM-DD">
                      {formatDateIndonesian(akadDate as string)}
                    </InlineEditableText>
                  </div>
                </div>

                <div className={`flex items-start gap-3 text-sm ${theme.textPrimary}`}>
                  <Clock className={`w-5 h-5 shrink-0 ${theme.accentColor} mt-0.5`} />
                  <div>
                    <span className="font-semibold block">Waktu</span>
                    <InlineEditableText field="akadTime" value={akadTime as string} placeholder="08:00 WIB">
                      {akadTime as string}
                    </InlineEditableText>
                  </div>
                </div>

                <div className={`flex items-start gap-3 text-sm ${theme.textPrimary}`}>
                  <MapPin className={`w-5 h-5 shrink-0 ${theme.accentColor} mt-0.5`} />
                  <div>
                    <span className="font-semibold block">
                      <InlineEditableText field="akadLocation" value={akadLocation as string} placeholder="Nama Gedung / Masjid">
                        {akadLocation as string}
                      </InlineEditableText>
                    </span>
                    <p className={`text-xs mt-1 ${theme.textSecondary}`}>
                      <InlineEditableText field="akadAddress" value={akadAddress as string} editType="textarea" placeholder="Alamat lengkap akad">
                        {akadAddress as string}
                      </InlineEditableText>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {akadMapUrl && (
              <a
                href={akadMapUrl as string}
                target="_blank"
                rel="noreferrer"
                className={`w-full py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold border transition-colors ${theme.borderColor} ${theme.textPrimary} hover:bg-black/5 dark:hover:bg-white/10`}
              >
                <ExternalLink className="w-4 h-4" />
                Buka Google Maps
              </a>
            )}
            <div className={`text-[10px] ${theme.textSecondary} opacity-60`}>
              <InlineEditableText field="akadMapUrl" value={akadMapUrl as string} editType="url" placeholder="https://maps.google.com/...">
                {!akadMapUrl ? 'Link Maps Akad (klik ✏️ untuk atur)' : ''}
              </InlineEditableText>
            </div>
          </motion.div>

          {/* Resepsi */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`p-6 sm:p-8 rounded-3xl ${theme.cardBg} flex flex-col justify-between space-y-6 shadow-xl border ${theme.borderColor}`}
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/20 text-rose-400">
                <InlineEditableText field="resepTitle" value={resepTitle as string} placeholder="Resepsi Pernikahan">
                  {(resepTitle as string) || 'Resepsi Pernikahan'}
                </InlineEditableText>
              </div>

              <div className="space-y-3">
                <div className={`flex items-start gap-3 text-sm ${theme.textPrimary}`}>
                  <Calendar className={`w-5 h-5 shrink-0 ${theme.accentColor} mt-0.5`} />
                  <div>
                    <span className="font-semibold block">Tanggal</span>
                    <InlineEditableText field="resepDate" value={resepDate as string} editType="text" placeholder="YYYY-MM-DD">
                      {formatDateIndonesian(resepDate as string)}
                    </InlineEditableText>
                  </div>
                </div>

                <div className={`flex items-start gap-3 text-sm ${theme.textPrimary}`}>
                  <Clock className={`w-5 h-5 shrink-0 ${theme.accentColor} mt-0.5`} />
                  <div>
                    <span className="font-semibold block">Waktu</span>
                    <InlineEditableText field="resepTime" value={resepTime as string} placeholder="10:00 WIB">
                      {resepTime as string}
                    </InlineEditableText>
                  </div>
                </div>

                <div className={`flex items-start gap-3 text-sm ${theme.textPrimary}`}>
                  <MapPin className={`w-5 h-5 shrink-0 ${theme.accentColor} mt-0.5`} />
                  <div>
                    <span className="font-semibold block">
                      <InlineEditableText field="resepLocation" value={resepLocation as string} placeholder="Nama Gedung Resepsi">
                        {resepLocation as string}
                      </InlineEditableText>
                    </span>
                    <p className={`text-xs mt-1 ${theme.textSecondary}`}>
                      <InlineEditableText field="resepAddress" value={resepAddress as string} editType="textarea" placeholder="Alamat lengkap resepsi">
                        {resepAddress as string}
                      </InlineEditableText>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {resepMapUrl && (
              <a
                href={resepMapUrl as string}
                target="_blank"
                rel="noreferrer"
                className={`w-full py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold border transition-colors ${theme.borderColor} ${theme.textPrimary} hover:bg-black/5 dark:hover:bg-white/10`}
              >
                <ExternalLink className="w-4 h-4" />
                Buka Google Maps
              </a>
            )}
            <div className={`text-[10px] ${theme.textSecondary} opacity-60`}>
              <InlineEditableText field="resepMapUrl" value={resepMapUrl as string} editType="url" placeholder="https://maps.google.com/...">
                {!resepMapUrl ? 'Link Maps Resepsi (klik ✏️ untuk atur)' : ''}
              </InlineEditableText>
            </div>
          </motion.div>
        </div>

        {/* Dress Code & Live Streaming Box */}
        {(dressCode || streamingUrl || true) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`p-6 rounded-3xl ${theme.cardBg} border ${theme.borderColor} flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left`}
          >
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.textSecondary}`}>
                👔 Dress Code &amp; Busana
              </span>
              <p className={`text-sm font-semibold ${theme.textPrimary}`}>
                <InlineEditableText field="dressCode" value={dressCode as string} placeholder="Batik / Pastel Elegant (kosongkan jika tidak ada)">
                  {(dressCode as string) || (
                    <span className="opacity-40 italic text-xs">Belum diatur</span>
                  )}
                </InlineEditableText>
              </p>
            </div>

            <div className="space-y-1 text-center md:text-right">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.textSecondary}`}>
                📡 Live Streaming URL
              </span>
              {streamingUrl ? (
                <a
                  href={streamingUrl as string}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  Saksikan Live Streaming
                </a>
              ) : (
                <p className={`text-xs ${theme.textSecondary} opacity-60`}>
                  <InlineEditableText field="streamingUrl" value={streamingUrl as string} editType="url" placeholder="https://youtube.com/live/...">
                    Belum ada link streaming (klik ✏️ untuk atur)
                  </InlineEditableText>
                </p>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
