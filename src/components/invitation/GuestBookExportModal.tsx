import React, { useState } from 'react';
import { RsvpData, InvitationData } from '@/lib/types';
import { formatDateIndonesian } from '@/lib/utils';
import { FileText, Printer, Download, X, Heart } from 'lucide-react';

interface GuestBookExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: InvitationData | null;
  rsvps: RsvpData[];
}

export function GuestBookExportModal({
  isOpen,
  onClose,
  invitation,
  rsvps,
}: GuestBookExportModalProps) {
  if (!isOpen || !invitation) return null;

  const hadirList = rsvps.filter((r) => r.attendanceStatus === 'HADIR');
  const raguList = rsvps.filter((r) => r.attendanceStatus === 'RAGU');
  const tidakHadirList = rsvps.filter((r) => r.attendanceStatus === 'TIDAK_HADIR');
  const totalPax = hadirList.reduce((acc, curr) => acc + (curr.paxCount || 1), 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
        {/* Modal Toolbar (Tidak akan ikut ter-print) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Buku Tamu &amp; Rekap Doa (Cetak PDF)</h2>
              <p className="text-xs text-slate-400">Pratinjau dokumen sebelum disimpan ke format PDF atau dicetak</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 flex items-center gap-2 shadow-lg transition"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Preview (Kertas A4 Putih) */}
        <div className="p-6 sm:p-10 overflow-y-auto bg-slate-800/40">
          <div
            id="printable-guestbook"
            className="w-full max-w-3xl mx-auto bg-white text-slate-900 p-8 sm:p-12 rounded-2xl shadow-2xl space-y-8 font-serif print:shadow-none print:p-0 print:m-0 print:rounded-none"
          >
            {/* Header Dokumen */}
            <div className="text-center border-b-2 border-slate-900/10 pb-6 space-y-2">
              <span className="text-[11px] uppercase tracking-widest font-sans font-bold text-amber-700 block">
                Buku Tamu &amp; Rekapitulasi Doa Restu
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                {invitation.groomName} &amp; {invitation.brideName}
              </h1>
              <p className="text-xs font-sans text-slate-500">
                Pernikahan {invitation.groomFullName} &amp; {invitation.brideFullName}
              </p>
              <p className="text-xs font-sans text-slate-400">
                Tanggal Acara: {formatDateIndonesian(invitation.akadDate)} | Lokasi: {invitation.akadLocation}
              </p>
            </div>

            {/* Statistik Ringkas */}
            <div className="grid grid-cols-4 gap-3 font-sans text-center border border-slate-200 rounded-xl p-4 bg-slate-50">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Respon</p>
                <p className="text-xl font-bold text-slate-800">{rsvps.length}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-emerald-600">Konfirmasi Hadir</p>
                <p className="text-xl font-bold text-emerald-700">{hadirList.length}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-amber-600">Jumlah Tamu (Pax)</p>
                <p className="text-xl font-bold text-amber-700">{totalPax} Orang</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-rose-600">Berhalangan</p>
                <p className="text-xl font-bold text-rose-700">{tidakHadirList.length}</p>
              </div>
            </div>

            {/* Tabel Buku Tamu & Doa */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 border-b pb-2">
                Daftar Tamu &amp; Untaian Doa Ucapan
              </h3>

              {rsvps.length === 0 ? (
                <p className="text-center text-xs font-sans text-slate-400 py-8 italic">
                  Belum ada ucapan dan konfirmasi doa dari tamu.
                </p>
              ) : (
                <div className="space-y-4 font-sans">
                  {rsvps.map((rsvp, idx) => (
                    <div
                      key={rsvp.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5 text-xs break-inside-avoid"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            {idx + 1}. {rsvp.guestName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              rsvp.attendanceStatus === 'HADIR'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rsvp.attendanceStatus === 'RAGU'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {rsvp.attendanceStatus === 'HADIR'
                              ? `Hadir (${rsvp.paxCount} Orang)`
                              : rsvp.attendanceStatus === 'RAGU'
                              ? 'Ragu-ragu'
                              : 'Tidak Hadir'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formatDateIndonesian(rsvp.createdAt)}
                        </span>
                      </div>

                      <p className="text-slate-600 italic font-serif text-sm leading-relaxed pt-1">
                        &ldquo;{rsvp.wishMessage}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Cetak */}
            <div className="text-center pt-8 border-t border-slate-200 text-xs font-sans text-slate-400 space-y-1">
              <p className="font-serif italic text-slate-600">
                &ldquo;Terima kasih atas segala doa restu dan kehadiran yang tulus.&rdquo;
              </p>
              <p>Dokumen resmi rekapitulasi buku tamu pernikahan NikahLink Platform</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

