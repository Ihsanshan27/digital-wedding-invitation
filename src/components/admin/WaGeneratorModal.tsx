'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  Copy,
  Plus,
  MessageCircle,
  UserPlus,
  Check,
  FileSpreadsheet,
  Upload,
  Download,
  Trash2,
  Edit3,
  Users
} from 'lucide-react';
import { InvitationData, GuestData } from '@/lib/types';
import { generateWaLink, exportToCSV } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface WaGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: InvitationData | null;
}

export function WaGeneratorModal({ isOpen, onClose, invitation }: WaGeneratorModalProps) {
  const { showToast } = useToast();
  const [guests, setGuests] = useState<GuestData[]>([]);
  const [guestName, setGuestName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Mode switcher & Bulk text state
  const [inputMode, setInputMode] = useState<'single' | 'bulk'>('single');
  const [bulkText, setBulkText] = useState('');
  const [customMessageTemplate, setCustomMessageTemplate] = useState<string>('');

  const fetchGuests = async () => {
    if (!invitation) return;
    try {
      const res = await fetch(`/api/guests?invitationId=${invitation.id}`);
      if (res.ok) {
        const data = await res.json();
        setGuests(data);
      }
    } catch {
      setGuests([]);
    }
  };

  useEffect(() => {
    if (invitation && isOpen) {
      fetchGuests();
      setCustomMessageTemplate(
        `Halo {guest_name},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda untuk menghadiri acara pernikahan kami:\n\n👰🤵 *${invitation.groomName} & ${invitation.brideName}*\n\nInformasi lengkap dan konfirmasi kehadiran dapat dilihat melalui tautan undangan berikut:\n👇\n{link}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nTerima kasih.`
      );
    }
  }, [invitation, isOpen]);

  if (!isOpen || !invitation) return null;

  // Single Guest Add
  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    try {
      const res = await fetch('/api/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId: invitation.id,
          name: guestName.trim(),
          phoneNumber: phoneNumber.trim(),
        }),
      });
      if (!res.ok) throw new Error('Gagal menambahkan tamu');
      const newGuest = await res.json();
      setGuests((prev) => [newGuest, ...prev]);
      setGuestName('');
      setPhoneNumber('');
      showToast(`Tamu ${newGuest.name} berhasil ditambahkan!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Gagal menambahkan tamu', 'error');
    }
  };

  // Bulk Guest Import (Multi-line text or CSV paste)
  const handleBulkImport = async () => {
    if (!bulkText.trim()) {
      showToast('Masukkan baris daftar nama tamu terlebih dahulu.', 'error');
      return;
    }

    const lines = bulkText.split('\n').filter((line) => line.trim().length > 0);
    const parsedGuests = lines.map((line) => {
      // Split by comma or tab or semicolon
      const parts = line.split(/[,;\t]/).map((p) => p.trim());
      return {
        name: parts[0] || '',
        phoneNumber: parts[1] || '',
      };
    }).filter((g) => g.name.length > 0);

    if (parsedGuests.length === 0) {
      showToast('Format teks tidak valid.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId: invitation.id,
          guests: parsedGuests,
        }),
      });
      if (!res.ok) throw new Error('Gagal import tamu');
      showToast(`Berhasil mengimpor ${parsedGuests.length} nama tamu!`, 'success');
      setBulkText('');
      setInputMode('single');
      fetchGuests();
    } catch (err: any) {
      showToast(err.message || 'Gagal melakukan bulk import', 'error');
    }
  };

  // File CSV upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setBulkText(text);
        setInputMode('bulk');
        showToast('File CSV berhasil dibaca. Silakan periksa dan tekan Import!', 'info');
      }
    };
    reader.readAsText(file);
  };

  // Delete single guest
  const handleDeleteGuest = async (id: string, name: string) => {
    if (!confirm(`Hapus ${name} dari daftar tamu?`)) return;
    try {
      const res = await fetch(`/api/guests?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setGuests((prev) => prev.filter((g) => g.id !== id));
        showToast(`Tamu ${name} dihapus`, 'info');
      }
    } catch {
      showToast('Gagal menghapus tamu', 'error');
    }
  };

  // Clear all guests
  const handleClearAllGuests = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus SELURUH daftar tamu?')) return;
    try {
      const res = await fetch(`/api/guests?invitationId=${invitation.id}`, { method: 'DELETE' });
      if (res.ok) {
        setGuests([]);
        showToast('Semua daftar tamu berhasil dikosongkan.', 'info');
      }
    } catch {
      showToast('Gagal mengosongkan tamu', 'error');
    }
  };

  // Copy text link
  const handleCopyLink = (guest: GuestData) => {
    const link = generateWaLink(
      guest.phoneNumber || '',
      guest.name,
      invitation.groomName,
      invitation.brideName,
      invitation.slug,
      customMessageTemplate
    );
    navigator.clipboard.writeText(link);
    setCopiedId(guest.id);
    showToast(`Pesan WA terpersonalisasi untuk ${guest.name} berhasil disalin!`, 'success');
    setTimeout(() => setCopiedId(null), 3000);
  };

  // Export CSV
  const handleExportCSVList = () => {
    if (guests.length === 0) {
      showToast('Belum ada tamu untuk diunduh.', 'error');
      return;
    }

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

    const rows = guests.map((g, index) => {
      const invUrl = `${baseUrl}/${invitation.slug}?to=${encodeURIComponent(g.name)}`;
      const waDirect = generateWaLink(
        g.phoneNumber || '',
        g.name,
        invitation.groomName,
        invitation.brideName,
        invitation.slug,
        customMessageTemplate
      );

      return {
        No: index + 1,
        'Nama Tamu': g.name,
        'Nomor WhatsApp': g.phoneNumber || '-',
        'Link Undangan Digital': invUrl,
        'Direct Link Broadcast WA': waDirect,
      };
    });

    exportToCSV(`Daftar_Tamu_WA_${invitation.slug}`, rows);
    showToast('File CSV Daftar Tamu & Link WA Berhasil Diunduh!', 'success');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl modal-slide-up sm:modal-slide-up-none sm:max-w-4xl w-full max-h-[92dvh] sm:max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 shrink-0">
                <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-xl font-bold font-serif truncate">WhatsApp Guest Manager &amp; Bulk Link Generator</h2>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Kelola daftar tamu, sebar broadcast undangan terpersonalisasi, dan ekspor link WA (Undangan: /{invitation.slug})
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full shrink-0">
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
            {/* Top Toolbar / Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setInputMode('single')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    inputMode === 'single'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Tambah Satuan
                </button>
                <button
                  onClick={() => setInputMode('bulk')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    inputMode === 'bulk'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Import Banyak (Bulk CSV)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer flex items-center gap-1.5 transition">
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  Upload File CSV
                  <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
                </label>

                <button
                  onClick={handleExportCSVList}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-xs font-semibold flex items-center gap-1.5 border border-amber-500/30 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh CSV Link WA
                </button>
              </div>
            </div>

            {/* Input Forms */}
            {inputMode === 'single' ? (
              <form onSubmit={handleAddGuest} className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 space-y-1 w-full">
                  <label className="text-[11px] text-slate-400 font-semibold">Nama Tamu Undangan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Budi Santoso & Keluarga"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div className="w-full sm:w-48 space-y-1">
                  <label className="text-[11px] text-slate-400 font-semibold">Nomor WA (Opsional)</label>
                  <input
                    type="text"
                    placeholder="081234567890"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Tamu
                </button>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-1">
                  <label className="text-xs font-semibold text-slate-300">
                    Paste Daftar Tamu (Satu Nama Per Baris / Format: Nama, NoWA)
                  </label>
                  <span className="text-[10px] text-slate-400">Contoh: Budi Santoso, 08123456789</span>
                </div>
                <textarea
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`Budi Santoso, 081234567890\nSiti Aminah, 089876543210\nAhmad Fauzi`}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white font-mono"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setBulkText('')}
                    className="px-3 py-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs"
                  >
                    Bersihkan
                  </button>
                  <button
                    onClick={handleBulkImport}
                    className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg"
                  >
                    <UserPlus className="w-4 h-4" />
                    Proses Import Banyak
                  </button>
                </div>
              </div>
            )}

            {/* Custom WA Message Template Editor */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" />
                  Template Pesan Undangan WhatsApp
                </span>
                <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-400">
                  <span>Variabel:</span>
                  <button
                    onClick={() => setCustomMessageTemplate((prev) => prev + ' {guest_name}')}
                    className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 hover:underline"
                  >
                    {'{guest_name}'}
                  </button>
                  <button
                    onClick={() => setCustomMessageTemplate((prev) => prev + ' {link}')}
                    className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 hover:underline"
                  >
                    {'{link}'}
                  </button>
                </div>
              </div>
              <textarea
                rows={3}
                value={customMessageTemplate}
                onChange={(e) => setCustomMessageTemplate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200"
              />
            </div>

            {/* Registered Guests Table */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                  <h3 className="text-sm font-bold text-white">
                    Daftar Tamu Undangan ({guests.length} Orang)
                  </h3>
                </div>

                {guests.length > 0 && (
                  <button
                    onClick={handleClearAllGuests}
                    className="text-[11px] text-rose-400 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Kosongkan Daftar Tamu
                  </button>
                )}
              </div>

              {guests.length === 0 ? (
                <div className="p-8 border border-dashed border-slate-800 rounded-2xl text-center space-y-2">
                  <p className="text-xs text-slate-400">
                    Belum ada nama tamu terdaftar. Gunakan form di atas atau upload file CSV untuk memasukkan daftar tamu Anda!
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {guests.map((g) => {
                    const waUrl = generateWaLink(
                      g.phoneNumber || '',
                      g.name,
                      invitation.groomName,
                      invitation.brideName,
                      invitation.slug,
                      customMessageTemplate
                    );

                    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
                    const guestCode = g.slugToken || 'QR-' + g.name.replace(/\s+/g, '-').toUpperCase();
                    const guestLink = `${baseUrl}/${invitation.slug}?to=${encodeURIComponent(g.name)}&code=${encodeURIComponent(guestCode)}`;

                    return (
                      <div
                        key={g.id}
                        className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-xs text-white truncate">{g.name}</h4>
                            {g.phoneNumber && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {g.phoneNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 font-mono truncate">
                            Link: <span className="text-amber-400/90">{guestLink}</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleCopyLink(g)}
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition"
                            title="Salin Pesan WA"
                          >
                            {copiedId === g.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-amber-400" />
                            )}
                            {copiedId === g.id ? 'Tersalin' : 'Salin Text'}
                          </button>

                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Kirim WA
                          </a>

                          <button
                            onClick={() => handleDeleteGuest(g.id, g.name)}
                            className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                            title="Hapus Tamu"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
