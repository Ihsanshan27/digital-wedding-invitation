'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { InvitationData, RsvpData } from '@/lib/types';
import { exportToCSV, formatDateIndonesian } from '@/lib/utils';
import { InvitationFormModal } from '@/components/admin/InvitationFormModal';
import { WaGeneratorModal } from '@/components/admin/WaGeneratorModal';
import {
  Download,
  Users,
  CheckCircle2,
  XCircle,
  HelpCircle,
  MessageSquare,
  Search,
  ExternalLink,
  Sparkles,
  ArrowLeft,
  Edit,
  MessageCircle,
  LogOut,
  User,
  Plus,
  Heart,
  RefreshCw,
  Loader2,
  PenLine
} from 'lucide-react';
import Link from 'next/link';
import { CustomSelect } from '@/components/ui/CustomSelect';

function ClientPortalContent() {
  const { showToast } = useToast();
  const { data: session } = useSession();

  const [invitations, setInvitations] = useState<InvitationData[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [selectedInvitation, setSelectedInvitation] = useState<InvitationData | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);

  const fetchClientInvitations = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/invitations');
      if (!res.ok) throw new Error('Gagal memuat data undangan');
      const data = await res.json();
      setInvitations(data);

      if (data.length > 0) {
        // Default to first invitation if not already selected
        if (!selectedSlug || !data.some((i: InvitationData) => i.slug === selectedSlug)) {
          setSelectedSlug(data[0].slug);
        }
      } else {
        setSelectedSlug('');
        setSelectedInvitation(null);
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal memuat data undangan', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientInvitations();
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    fetch(`/api/invitations/${selectedSlug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Undangan tidak ditemukan');
        return res.json();
      })
      .then((data) => setSelectedInvitation(data))
      .catch((err) => showToast(err.message || 'Gagal memuat rincian undangan', 'error'));
  }, [selectedSlug]);

  const handleSaveInvitation = async (formData: Partial<InvitationData>) => {
    try {
      const isEditing = !!formData.id;
      const url = isEditing ? `/api/invitations/${formData.slug}` : '/api/invitations';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Gagal menyimpan data undangan');
      }

      showToast(`Undangan ${formData.slug} berhasil ${isEditing ? 'diperbarui' : 'dibuat'}!`, 'success');
      setIsFormOpen(false);
      fetchClientInvitations();
    } catch (err: any) {
      showToast(err.message || 'Terjadi kesalahan saat menyimpan.', 'error');
    }
  };

  const rsvps = selectedInvitation?.rsvps || [];

  const totalHadir = rsvps.filter((r) => r.attendanceStatus === 'HADIR').length;
  const totalPax = rsvps
    .filter((r) => r.attendanceStatus === 'HADIR')
    .reduce((acc, curr) => acc + (curr.paxCount || 1), 0);
  const totalRagu = rsvps.filter((r) => r.attendanceStatus === 'RAGU').length;
  const totalTidakHadir = rsvps.filter((r) => r.attendanceStatus === 'TIDAK_HADIR').length;

  const filteredRsvps = rsvps.filter((r) => {
    const matchesSearch =
      r.guestName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.wishMessage.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || r.attendanceStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportCSV = () => {
    if (rsvps.length === 0) {
      showToast('Belum ada data RSVP untuk diunduh.', 'error');
      return;
    }

    const rows = rsvps.map((r, i) => ({
      No: i + 1,
      'Nama Tamu': r.guestName,
      'Status Kehadiran': r.attendanceStatus === 'HADIR' ? 'Hadir' : r.attendanceStatus === 'RAGU' ? 'Ragu' : 'Tidak Hadir',
      'Jumlah Pax': r.paxCount || 1,
      'Pesan & Doa': r.wishMessage,
      'Tanggal Konfirmasi': new Date(r.createdAt).toLocaleString('id-ID'),
    }));

    exportToCSV(`Daftar_RSVP_${selectedSlug}`, rows);
    showToast('File CSV Kehadiran Tamu Berhasil Diunduh!', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 space-y-8">
      {/* Header & User Profile Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-amber-400 fill-amber-400" />
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
              Portal Mandiri Klien
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Kelola data undangan pernikahan Anda, pantau ucapan tamu, dan buat link WhatsApp
          </p>
        </div>

        {/* User Info & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchClientInvitations}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition"
            title="Muat Ulang Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Ke Beranda
          </Link>

          {session?.user && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 min-w-0">
                <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-white leading-none truncate">{session.user.name}</p>
                  <p className="text-[10px] text-amber-400 font-medium">Klien Multi-Tenant</p>
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition"
                title="Keluar Akun"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="p-16 border border-slate-800 rounded-3xl bg-slate-900/50 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-xs text-slate-400">Memuat data undangan Anda...</p>
        </div>
      ) : invitations.length === 0 ? (
        <div className="p-12 border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/40 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-xl font-bold font-serif text-white">Belum Ada Undangan</h3>
            <p className="text-xs text-slate-400">
              Anda belum memiliki undangan digital yang aktif. Buat undangan pernikahan Anda sekarang dalam hitungan menit!
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedInvitation(null);
              setIsFormOpen(true);
            }}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 inline-flex items-center gap-2 shadow-xl"
          >
            <Plus className="w-4 h-4" />
            Buat Undangan Pernikahan Saya
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Invitation Selection & Quick Action Controls */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
            <div className="space-y-1 w-full md:w-auto">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Pilih Undangan Aktif:</span>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <CustomSelect
                  options={invitations.map((inv) => ({
                    value: inv.slug,
                    label: `${inv.groomName} & ${inv.brideName}`,
                    badge: `/${inv.slug}`,
                  }))}
                  value={selectedSlug}
                  onChange={(val) => setSelectedSlug(val)}
                  placeholder="Pilih Undangan..."
                  className="w-full sm:w-64"
                />

                {selectedSlug && (
                  <Link
                    href={`/${selectedSlug}`}
                    target="_blank"
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4 text-amber-400" />
                    Lihat Web Undangan
                  </Link>
                )}
              </div>
            </div>

            {/* Quick Actions for Selected Invitation */}
            <div className="w-full md:w-auto space-y-2">
              {selectedSlug && (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/client-portal/builder/${selectedSlug}`}
                    className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-xs hover:from-amber-400 hover:to-yellow-400 flex items-center justify-center gap-1.5 shadow-lg transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="truncate">Live Builder 🎨</span>
                  </Link>
                  <Link
                    href={`/${selectedSlug}?editMode=true`}
                    target="_blank"
                    className="py-2.5 rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/30 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    Edit Inline ✏️
                  </Link>
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs hover:bg-slate-700 flex items-center justify-center gap-1.5 transition"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit Form Modal</span>
                  <span className="sm:hidden">Edit Modal</span>
                </button>
                <button
                  onClick={() => setIsWaModalOpen(true)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Buat Link WA</span>
                  <span className="sm:hidden">WA Tamu</span>
                </button>
              </div>
            </div>
          </div>

          {/* Metrics Summary Grid — 2-col on mobile, 4-col on lg */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-400 font-bold uppercase">
                <span>Konfirmasi Hadir</span>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-3xl font-bold text-emerald-400 font-mono">{totalHadir} Tamu</h3>
              <p className="text-xs text-slate-400">Total Tamu: {totalPax} orang/pax</p>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-400 font-bold uppercase">
                <span className="leading-tight">Masih Ragu</span>
                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              </div>
              <h3 className="text-xl sm:text-3xl font-bold text-amber-400 font-mono">{totalRagu} Tamu</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">Menunggu konfirmasi</p>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-400 font-bold uppercase">
                <span className="leading-tight">Tidak Hadir</span>
                <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
              </div>
              <h3 className="text-xl sm:text-3xl font-bold text-rose-400 font-mono">{totalTidakHadir} Tamu</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">Menyampaikan doa</p>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-400 font-bold uppercase">
                <span className="leading-tight">Total Respon</span>
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400 shrink-0" />
              </div>
              <h3 className="text-xl sm:text-3xl font-bold text-purple-400 font-mono">{rsvps.length} Ucapan</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">Di buku tamu</p>
            </div>
          </div>

          {/* Main Table & CSV Exporter */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-2xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold font-serif text-white">Daftar Rekap Kehadiran Tamu</h2>
                <p className="text-xs text-slate-400">Rekap konfirmasi real-time untuk acara pernikahan Anda</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Cari nama tamu / ucapan..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>

                <CustomSelect
                  options={[
                    { value: 'ALL', label: 'Semua Status' },
                    { value: 'HADIR', label: 'Hadir Saja' },
                    { value: 'RAGU', label: 'Ragu Saja' },
                    { value: 'TIDAK_HADIR', label: 'Tidak Hadir' },
                  ]}
                  value={statusFilter}
                  onChange={(val) => setStatusFilter(val)}
                  className="w-40"
                />

                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 flex items-center gap-2 shadow-lg transition"
                >
                  <Download className="w-4 h-4" />
                  Unduh CSV
                </button>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {filteredRsvps.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  Belum ada data konfirmasi kehadiran tamu.
                </div>
              ) : (
                filteredRsvps.map((rsvp) => (
                  <div key={rsvp.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-white text-sm">{rsvp.guestName}</p>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                        rsvp.attendanceStatus === 'HADIR'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : rsvp.attendanceStatus === 'RAGU'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {rsvp.attendanceStatus === 'HADIR' ? 'Hadir' : rsvp.attendanceStatus === 'RAGU' ? 'Ragu' : 'Tidak Hadir'}
                      </span>
                    </div>
                    {rsvp.attendanceStatus === 'HADIR' && (
                      <p className="text-xs text-amber-300 font-mono font-bold">{rsvp.paxCount} Orang</p>
                    )}
                    <p className="text-xs text-slate-400 italic">&ldquo;{rsvp.wishMessage}&rdquo;</p>
                    <p className="text-[10px] text-slate-500 font-mono">{formatDateIndonesian(rsvp.createdAt)}</p>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-4">Nama Tamu</th>
                    <th className="p-4">Status Kehadiran</th>
                    <th className="p-4">Jumlah Pax</th>
                    <th className="p-4">Pesan & Doa Restu</th>
                    <th className="p-4 text-right">Waktu Konfirmasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredRsvps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        Belum ada data konfirmasi kehadiran tamu.
                      </td>
                    </tr>
                  ) : (
                    filteredRsvps.map((rsvp) => (
                      <tr key={rsvp.id} className="hover:bg-slate-800/50 transition">
                        <td className="p-4 font-bold text-white text-sm">{rsvp.guestName}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            rsvp.attendanceStatus === 'HADIR'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : rsvp.attendanceStatus === 'RAGU'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {rsvp.attendanceStatus === 'HADIR' ? 'Hadir' : rsvp.attendanceStatus === 'RAGU' ? 'Ragu-ragu' : 'Tidak Hadir'}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-amber-300">
                          {rsvp.attendanceStatus === 'HADIR' ? `${rsvp.paxCount} Orang` : '-'}
                        </td>
                        <td className="p-4 max-w-xs truncate text-slate-300 italic">
                          &ldquo;{rsvp.wishMessage}&rdquo;
                        </td>
                        <td className="p-4 text-right text-slate-400 font-mono">
                          {formatDateIndonesian(rsvp.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Form Modal */}
      <InvitationFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveInvitation}
        initialData={selectedInvitation}
      />

      {/* WA Link Generator Modal */}
      <WaGeneratorModal
        isOpen={isWaModalOpen}
        onClose={() => setIsWaModalOpen(false)}
        invitation={selectedInvitation}
      />
    </div>
  );
}

export default function ClientPortalPage() {
  return (
    <ToastProvider>
      <ClientPortalContent />
    </ToastProvider>
  );
}
