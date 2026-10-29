'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Copy, Check, QrCode, Gift, X } from 'lucide-react';
import { InvitationData, BankAccountItem } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { useToast } from '@/components/ui/Toast';

interface DigitalEnvelopeSectionProps {
  invitation: InvitationData;
}

export function DigitalEnvelopeSection({ invitation }: DigitalEnvelopeSectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const bankAccounts: BankAccountItem[] = invitation.bankAccounts || [];
  const { showToast } = useToast();

  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [activeQrisUrl, setActiveQrisUrl] = useState<string | null>(null);

  if (bankAccounts.length === 0) return null;

  const handleCopy = (accNumber: string, bankName: string) => {
    navigator.clipboard.writeText(accNumber);
    setCopiedAccount(accNumber);
    showToast(`Nomor Rekening ${bankName} (${accNumber}) Berhasil Disalin!`, 'success');
    setTimeout(() => setCopiedAccount(null), 3000);
  };

  return (
    <section className="py-16 px-4 text-center">
      <div className="max-w-3xl mx-auto space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-2"
        >
          <span className={`text-xs uppercase tracking-widest font-semibold ${theme.textSecondary}`}>
            Kado Digital / Angpao
          </span>
          <h2 className={`text-3xl sm:text-5xl font-serif font-bold ${theme.textPrimary}`}>
            Amplop Digital
          </h2>
          <p className={`text-xs sm:text-sm max-w-lg mx-auto ${theme.textSecondary}`}>
            Doa Restu Anda merupakan karunia yang sangat berarti bagi kami. Dan jika Anda ingin memberi hadiah, kami sediakan Amplop Digital untuk memudahkan Anda.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {bankAccounts.map((account, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`p-6 rounded-3xl ${theme.cardBg} border ${theme.borderColor} space-y-4 flex flex-col justify-between shadow-xl`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CreditCard className={`w-5 h-5 shrink-0 ${theme.accentColor}`} />
                    <span className={`text-base font-bold uppercase truncate ${theme.textPrimary}`}>
                      {account.bankName}
                    </span>
                  </div>
                  {account.qrisUrl && (
                    <button
                      onClick={() => setActiveQrisUrl(account.qrisUrl!)}
                      className="p-1.5 rounded-lg bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 transition text-xs font-semibold flex items-center gap-1 shrink-0"
                    >
                      <QrCode className="w-4 h-4" />
                      QRIS
                    </button>
                  )}
                </div>

                <div className="text-left bg-black/5 dark:bg-white/5 p-4 rounded-2xl border border-white/10 space-y-1">
                  <span className={`text-xs uppercase font-medium ${theme.textSecondary}`}>
                    Nomor Rekening / HP:
                  </span>
                  <p className={`text-base sm:text-xl font-mono font-bold tracking-wider break-all ${theme.textPrimary}`}>
                    {account.accountNumber}
                  </p>
                  <p className={`text-xs font-medium ${theme.textSecondary}`}>
                    a.n. <span className="font-semibold text-amber-400">{account.holderName}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleCopy(account.accountNumber, account.bankName)}
                className={`w-full py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold shadow-md transition-all ${
                  copiedAccount === account.accountNumber
                    ? 'bg-emerald-600 text-white'
                    : `${theme.buttonBg} ${theme.buttonText}`
                }`}
              >
                {copiedAccount === account.accountNumber ? (
                  <>
                    <Check className="w-4 h-4" />
                    Berhasil Disalin!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Salin Nomor Rekening
                  </>
                )}
              </button>
            </motion.div>
          ))}
        </div>

        {/* Physical Gift Section */}
        {(invitation.giftAddress || invitation.giftRecipient) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`p-6 sm:p-8 rounded-3xl ${theme.cardBg} border ${theme.borderColor} space-y-4 text-left shadow-xl max-w-xl mx-auto`}
          >
            <div className="flex items-center gap-2">
              <Gift className={`w-6 h-6 ${theme.accentColor}`} />
              <h3 className={`text-lg font-bold font-serif ${theme.textPrimary}`}>
                Kirim Kado Physical / Fisik
              </h3>
            </div>
            <p className={`text-xs leading-relaxed ${theme.textSecondary}`}>
              Bagi Anda yang ingin mengirimkan kado berupa barang fisik, kado dapat dikirimkan ke alamat berikut:
            </p>
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/10 space-y-2">
              {invitation.giftRecipient && (
                <p className={`text-sm font-bold ${theme.textPrimary}`}>
                  Penerima: <span className="text-amber-400">{invitation.giftRecipient}</span>
                  {invitation.giftPhone && <span className="text-xs font-mono font-normal block text-slate-300">No. HP: {invitation.giftPhone}</span>}
                </p>
              )}
              {invitation.giftAddress && (
                <p className={`text-xs ${theme.textSecondary} leading-relaxed`}>
                  {invitation.giftAddress}
                </p>
              )}
            </div>
            {invitation.giftAddress && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(invitation.giftAddress!);
                  showToast('Alamat Pengiriman Kado Berhasil Disalin!', 'success');
                }}
                className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold border transition ${theme.borderColor} ${theme.textPrimary} hover:bg-black/5 dark:hover:bg-white/10`}
              >
                <Copy className="w-4 h-4" />
                Salin Alamat Kado Fisik
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* QRIS Modal Popup */}
      <AnimatePresence>
        {activeQrisUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveQrisUrl(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 text-white p-6 rounded-3xl max-w-sm w-full space-y-4 border border-slate-700 shadow-2xl relative text-center"
            >
              <button
                onClick={() => setActiveQrisUrl(null)}
                className="absolute right-4 top-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-amber-300">Scan Code QRIS</h3>
                <p className="text-xs text-slate-400">Scan menggunakan GoPay, OVO, ShopeePay, DANA, atau M-Banking</p>
              </div>
              <div className="bg-white p-4 rounded-2xl inline-block shadow-inner">
                <img src={activeQrisUrl} alt="QRIS Code" className="w-52 h-52 object-contain mx-auto" />
              </div>
              <button
                onClick={() => setActiveQrisUrl(null)}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700"
              >
                Tutup QRIS
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
