'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, CheckCircle2, XCircle, HelpCircle, MessageSquareHeart, Users, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { InvitationData, RsvpData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { formatDateIndonesian } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { CustomSelect } from '@/components/ui/CustomSelect';

interface RsvpSectionProps {
  invitation: InvitationData;
  initialGuestName?: string;
  initialRsvps?: RsvpData[];
}

export function RsvpSection({ invitation, initialGuestName = '', initialRsvps = [] }: RsvpSectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const { showToast } = useToast();

  const [rsvps, setRsvps] = useState<RsvpData[]>(initialRsvps);
  const [guestName, setGuestName] = useState(initialGuestName);
  const [attendanceStatus, setAttendanceStatus] = useState<'HADIR' | 'TIDAK_HADIR' | 'RAGU'>('HADIR');
  const [paxCount, setPaxCount] = useState(1);
  const [wishMessage, setWishMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !wishMessage.trim()) {
      showToast('Harap isi nama dan pesan ucapan Anda.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId: invitation.id,
          guestName,
          attendanceStatus,
          paxCount,
          wishMessage,
        }),
      });

      if (!res.ok) {
        throw new Error('Gagal mengirim ucapan');
      }

      const newRsvp: RsvpData = await res.json();
      setRsvps((prev) => [newRsvp, ...prev]);

      showToast('Terima kasih! Konfirmasi & ucapan Anda berhasil terkirim.', 'success');
      setWishMessage('');

      if (attendanceStatus === 'HADIR') {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.7 },
        });
      }
    } catch (err: any) {
      showToast(err.message || 'Terjadi kesalahan saat mengkonfirmasi.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            Konfirmasi Kehadiran & Doa
          </span>
          <h2 className={`text-3xl sm:text-5xl font-serif font-bold ${theme.textPrimary}`}>
            RSVP & Buku Tamu
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={`lg:col-span-5 p-6 sm:p-8 rounded-3xl ${theme.cardBg} border ${theme.borderColor} shadow-xl space-y-6`}
          >
            <h3 className={`text-xl font-bold font-serif ${theme.textPrimary} flex items-center gap-2`}>
              <MessageSquareHeart className={`w-5 h-5 ${theme.accentColor}`} />
              Isi Konfirmasi
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className={`text-xs font-semibold uppercase tracking-wider ${theme.textSecondary}`}>
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  className="w-full px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/10 border border-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className={`text-xs font-semibold uppercase tracking-wider ${theme.textSecondary}`}>
                  Konfirmasi Kehadiran *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'HADIR', label: 'Hadir', icon: CheckCircle2, color: 'text-emerald-500' },
                    { id: 'RAGU', label: 'Ragu', icon: HelpCircle, color: 'text-amber-500' },
                    { id: 'TIDAK_HADIR', label: 'Maaf, Tidak', icon: XCircle, color: 'text-rose-500' },
                  ].map((status) => {
                    const Icon = status.icon;
                    const isSelected = attendanceStatus === status.id;
                    return (
                      <button
                        key={status.id}
                        type="button"
                        onClick={() => setAttendanceStatus(status.id as any)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-400 ring-2 ring-amber-500/50'
                            : 'border-white/10 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${status.color}`} />
                        {status.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {attendanceStatus === 'HADIR' && (
                <div className="space-y-1">
                  <label className={`text-xs font-semibold uppercase tracking-wider ${theme.textSecondary}`}>
                    Jumlah Orang (Pax)
                  </label>
                  <div className="flex items-center gap-2">
                    <Users className={`w-4 h-4 ${theme.accentColor} shrink-0`} />
                    <CustomSelect
                      options={[
                        { value: 1, label: '1 Orang' },
                        { value: 2, label: '2 Orang' },
                        { value: 3, label: '3 Orang' },
                        { value: 4, label: '4 Orang' },
                        { value: 5, label: '5 Orang' },
                      ]}
                      value={paxCount}
                      onChange={(val) => setPaxCount(Number(val))}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className={`text-xs font-semibold uppercase tracking-wider ${theme.textSecondary}`}>
                  Pesan & Doa Restu *
                </label>
                <textarea
                  required
                  rows={4}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Tuliskan ucapan & doa terbaik Anda..."
                  className="w-full px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/10 border border-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold shadow-lg transition-transform hover:scale-102 ${theme.buttonBg} ${theme.buttonText}`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Kirim Konfirmasi & Ucapan
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Wishes Feed List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={`lg:col-span-7 p-6 sm:p-8 rounded-3xl ${theme.cardBg} border ${theme.borderColor} shadow-xl space-y-6 max-h-[540px] flex flex-col`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <h3 className={`text-xl font-bold font-serif ${theme.textPrimary}`}>
                Ucapan Doa Restu ({rsvps.length})
              </h3>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 ${theme.accentColor} shrink-0`}>
                Real-Time Updates
              </span>
            </div>

            <div className="overflow-y-auto space-y-4 pr-2 custom-scrollbar flex-1">
              {rsvps.length === 0 ? (
                <p className={`text-xs text-center py-12 ${theme.textSecondary}`}>
                  Belum ada ucapan. Jadilah yang pertama memberikan ucapan!
                </p>
              ) : (
                <AnimatePresence initial={false}>
                  {rsvps.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/10 space-y-2 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-bold text-sm ${theme.textPrimary}`}>
                          {item.guestName}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                            item.attendanceStatus === 'HADIR'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : item.attendanceStatus === 'RAGU'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {item.attendanceStatus === 'HADIR'
                            ? `Hadir (${item.paxCount} Pax)`
                            : item.attendanceStatus === 'RAGU'
                            ? 'Ragu-ragu'
                            : 'Tidak Hadir'}
                        </span>
                      </div>
                      <p className={`text-xs sm:text-sm leading-relaxed ${theme.textSecondary}`}>
                        &ldquo;{item.wishMessage}&rdquo;
                      </p>
                      <span className="text-[10px] text-slate-400 block text-right">
                        {formatDateIndonesian(item.createdAt)}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>

        {/* Dynamic Closing Thank You Note */}
        {invitation.closingText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`p-8 rounded-3xl ${theme.cardBg} border ${theme.borderColor} text-center space-y-4 shadow-xl`}
          >
            <p className={`text-sm sm:text-base leading-relaxed font-serif italic ${theme.textPrimary}`}>
              &ldquo;{invitation.closingText}&rdquo;
            </p>
            <p className={`text-xs uppercase tracking-widest font-semibold ${theme.textSecondary}`}>
              Kami Yang Berbahagia,
            </p>
            <h3 className={`text-xl sm:text-2xl font-serif font-bold ${theme.accentColor}`}>
              {invitation.groomName} & {invitation.brideName}
            </h3>
          </motion.div>
        )}
      </div>
    </section>
  );
}
