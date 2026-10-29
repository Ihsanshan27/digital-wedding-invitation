import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { InvitationData, RsvpData } from '@/lib/types';
import { exportToCSV, formatDateIndonesian } from '@/lib/utils';
import { InvitationFormModal } from '@/components/admin/InvitationFormModal';
import { WaGeneratorModal } from '@/components/admin/WaGeneratorModal';
import { PaymentModal } from '@/components/payment/PaymentModal';
import { MusicSelectorModal } from '@/components/invitation/MusicSelectorModal';
import { GuestBookExportModal } from '@/components/invitation/GuestBookExportModal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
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
  PenLine,
  CreditCard,
  ShieldCheck,
  Music,
  QrCode,
  FileText,
} from 'lucide-react';

function ClientPortalContent() {
  const { showToast } = useToast();
  const { user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [invitations, setInvitations] = useState<InvitationData[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [selectedInvitation, setSelectedInvitation] = useState<InvitationData | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [isGuestBookModalOpen, setIsGuestBookModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login?callbackUrl=/client-portal');
      }
    }
  }, [user, authLoading, navigate]);

  const fetchClientInvitations = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/invitations');
      const data = res.data;
      setInvitations(data);

      if (data.length > 0) {
        if (!selectedSlug || !data.some((i: InvitationData) => i.slug === selectedSlug)) {
          setSelectedSlug(data[0].slug);
        }
      } else {
        setSelectedSlug('');
        setSelectedInvitation(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal memuat data undangan', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchClientInvitations();
    }
  }, [user]);

  useEffect(() => {
    if (!selectedSlug) return;
    api
      .get(`/invitations/${selectedSlug}`)
      .then((res) => {
        setSelectedInvitation(res.data);
      })
      .catch((err) => {
        showToast(err.response?.data?.error || 'Gagal memuat detail undangan', 'error');
      });
  }, [selectedSlug]);

  const handleSaveInvitation = async (formData: Partial<InvitationData>) => {
    try {
      const isEditing = !!formData.id;
      if (isEditing) {
        await api.put(`/invitations/${formData.slug}`, formData);
      } else {
        await api.post('/invitations', formData);
      }

      showToast(`Undangan ${formData.slug} berhasil ${isEditing ? 'diperbarui' : 'dibuat'}!`, 'success');
      fetchClientInvitations();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Terjadi kesalahan saat menyimpan.', 'error');
    }
  };

  const handleSelectMusic = async (musicUrl: string) => {
    if (!selectedInvitation) return;
    try {
      await api.put(`/invitations/${selectedInvitation.slug}`, { musicUrl });
      setSelectedInvitation((prev) => (prev ? { ...prev, musicUrl } : prev));
      showToast('Lagu latar undangan berhasil diperbarui!', 'success');
    } catch (err) {
      showToast('Gagal memperbarui lagu latar.', 'error');
    }
  };

  // RSVP metrics calculations
  const rsvps = selectedInvitation?.rsvps || [];
  const totalHadir = rsvps.filter((r) => r.attendanceStatus === 'HADIR');
  const totalTidakHadir = rsvps.filter((r) => r.attendanceStatus === 'TIDAK_HADIR');
  const totalRagu = rsvps.filter((r) => r.attendanceStatus === 'RAGU');
  const totalPax = totalHadir.reduce((acc, curr) => acc + (curr.paxCount || 1), 0);

  const filteredRsvps = rsvps.filter((r) => {
    const matchName = r.guestName.toLowerCase().includes(searchFilter.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || r.attendanceStatus === statusFilter;
    return matchName && matchStatus;
  });

  const handleExportCSV = () => {
    if (!selectedInvitation || rsvps.length === 0) {
      showToast('Tidak ada data RSVP untuk diekspor', 'error');
      return;
    }
    const exportData = rsvps.map((r, idx) => ({
      No: idx + 1,
      'Nama Tamu': r.guestName,
      Status: r.attendanceStatus === 'HADIR' ? 'Hadir' : r.attendanceStatus === 'RAGU' ? 'Ragu-ragu' : 'Tidak Hadir',
      'Jumlah Pax': r.attendanceStatus === 'HADIR' ? r.paxCount : 0,
      'Pesan Doa': r.wishMessage,
      'Waktu RSVP': new Date(r.createdAt).toLocaleString('id-ID'),
    }));

    exportToCSV(`rekap-rsvp-${selectedInvitation.slug}`, exportData);
    showToast('Data RSVP berhasil diekspor ke format CSV!', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 space-y-8">
      {/* Top Navbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-400 fill-current" />
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
              Portal Mandiri Klien
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Kelola data undangan pernikahan, aktivasi paket, daftar tamu WhatsApp, QR check-in &amp; musik
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={fetchClientInvitations}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
            <span>Beranda</span>
          </Link>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white leading-none">{user?.name || 'Klien'}</p>
              <p className="text-[10px] text-emerald-400 uppercase tracking-wider">{user?.role || 'client'}</p>
            </div>
            <button
              onClick={() => logout()}
              className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Invitations Selector Bar */}
      {invitations.length === 0 && !isLoading ? (
        <div className="p-8 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <Sparkles className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Belum Ada Undangan</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Akun Anda belum memiliki undangan yang terhubung. Buat undangan pertama Anda sekarang!
          </p>
          <button
            onClick={() => {
              setSelectedInvitation(null);
              setIsFormOpen(true);
            }}
            className="px-6 py-3 rounded-full bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition"
          >
            Buat Undangan Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Invitation Header Card */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                  Undangan: /{selectedSlug}
                </span>
                {selectedInvitation && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                      selectedInvitation.isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {selectedInvitation.isActive ? 'Aktif' : 'Nonaktif / Belum Dibayar'}
                  </span>
                )}
                {selectedInvitation && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 uppercase font-mono">
                    Paket {selectedInvitation.packageType}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-serif font-bold text-white">
                {selectedInvitation ? `${selectedInvitation.groomName} & ${selectedInvitation.brideName}` : 'Memuat...'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedInvitation && (
                <>
                  {/* Tombol Bayar / Upgrade Paket */}
                  <button
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 flex items-center gap-1.5 shadow-lg shadow-amber-500/20 transition"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Bayar / Upgrade</span>
                  </button>

                  {/* Tombol QR Code Check-in Meja Tamu */}
                  <Link
                    to={`/check-in/${selectedInvitation.slug}`}
                    target="_blank"
                    className="px-3.5 py-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-xs font-semibold text-purple-300 hover:bg-purple-500 hover:text-white flex items-center gap-1.5 transition"
                    title="Buka Layar Meja Penerima Tamu di Lokasi Resepsi"
                  >
                    <QrCode className="w-3.5 h-3.5 text-purple-400" />
                    <span>Meja Tamu (QR Scan)</span>
                  </Link>

                  {/* Tombol Pilih Musik */}
                  <button
                    onClick={() => setIsMusicModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs font-semibold text-sky-400 hover:bg-sky-500 hover:text-slate-950 flex items-center gap-1.5 transition"
                    title="Ganti Musik Latar Undangan"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>Ganti Musik</span>
                  </button>

                  <Link
                    to={`/${selectedInvitation.slug}`}
                    target="_blank"
                    className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white hover:bg-slate-700 flex items-center gap-1.5 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                    <span>Lihat Undangan</span>
                  </Link>

                  <button
                    onClick={() => setIsWaModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 flex items-center gap-1.5 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Daftar Tamu &amp; WA</span>
                  </button>

                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit Form</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RSVP Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Total Respon</span>
              <p className="text-2xl font-bold font-mono text-white">{rsvps.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/20 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold">Hadir (Total Tamu)</span>
              <p className="text-2xl font-bold font-mono text-emerald-300">
                {totalHadir.length} <span className="text-sm font-normal text-emerald-400/80">({totalPax} Pax)</span>
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/20 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-amber-400 font-bold">Masih Ragu</span>
              <p className="text-2xl font-bold font-mono text-amber-300">{totalRagu.length}</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-rose-500/20 space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-rose-400 font-bold">Tidak Hadir</span>
              <p className="text-2xl font-bold font-mono text-rose-300">{totalTidakHadir.length}</p>
            </div>
          </div>

          {/* Rekap RSVP Table & Filter */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Rekap Kehadiran &amp; Ucapan Doa</h3>
                <p className="text-xs text-slate-400">Total {rsvps.length} tamu telah mengisi konfirmasi RSVP</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setIsGuestBookModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold hover:bg-purple-500 hover:text-white flex items-center gap-2 transition"
                >
                  <FileText className="w-4 h-4" />
                  <span>Cetak Buku Tamu PDF</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 flex items-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Excel (CSV)</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/50">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-4">Nama Tamu</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Jumlah Pax</th>
                    <th className="p-4">Ucapan &amp; Doa</th>
                    <th className="p-4 text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filteredRsvps.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        Belum ada data konfirmasi kehadiran.
                      </td>
                    </tr>
                  ) : (
                    filteredRsvps.map((rsvp) => (
                      <tr key={rsvp.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-4 font-bold text-white">{rsvp.guestName}</td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              rsvp.attendanceStatus === 'HADIR'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : rsvp.attendanceStatus === 'RAGU'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            }`}
                          >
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

      {/* Payment / Upgrade Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        invitationId={selectedInvitation?.id}
        invitationSlug={selectedInvitation?.slug}
        currentPackage={selectedInvitation?.packageType || 'basic'}
        onSuccess={() => {
          fetchClientInvitations();
        }}
      />

      {/* Music Selector Modal */}
      <MusicSelectorModal
        isOpen={isMusicModalOpen}
        onClose={() => setIsMusicModalOpen(false)}
        currentMusicUrl={selectedInvitation?.musicUrl || ''}
        onSelectMusic={handleSelectMusic}
      />

      {/* Guest Book Printable PDF Modal */}
      <GuestBookExportModal
        isOpen={isGuestBookModalOpen}
        onClose={() => setIsGuestBookModalOpen(false)}
        invitation={selectedInvitation}
        rsvps={rsvps}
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
