import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { StatsCards } from '@/components/admin/StatsCards';
import { InvitationFormModal } from '@/components/admin/InvitationFormModal';
import { WaGeneratorModal } from '@/components/admin/WaGeneratorModal';
import { AnalyticsSummary, InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import {
  Plus,
  Search,
  ExternalLink,
  Edit,
  Trash2,
  MessageCircle,
  ShieldCheck,
  Eye,
  RefreshCw,
  Home,
  CheckCircle,
  XCircle,
  LogOut,
  User,
  Sparkles,
  PenLine,
} from 'lucide-react';

function AdminDashboardContent() {
  const { showToast } = useToast();
  const { user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<AnalyticsSummary>({
    totalClients: 0,
    activeInvitations: 0,
    totalRsvps: 0,
    totalViews: 0,
  });
  const [invitations, setInvitations] = useState<InvitationData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<InvitationData | null>(null);
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [targetWaInvitation, setTargetWaInvitation] = useState<InvitationData | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login?callbackUrl=/admin');
      } else if (user.role !== 'admin') {
        navigate('/client-portal');
      }
    }
  }, [user, authLoading, navigate]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [resStats, resInvitations] = await Promise.all([
        api.get('/analytics'),
        api.get('/invitations'),
      ]);

      setStats(resStats.data);
      setInvitations(resInvitations.data);
    } catch (err: any) {
      showToast('Gagal memuat data dashboard.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const handleSaveInvitation = async (formData: Partial<InvitationData>) => {
    try {
      const isEditing = !!formData.id;
      if (isEditing) {
        await api.put(`/invitations/${formData.slug}`, formData);
      } else {
        await api.post('/invitations', formData);
      }

      showToast(`Undangan ${formData.slug} berhasil ${isEditing ? 'diperbarui' : 'dibuat'}!`, 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Terjadi kesalahan saat menyimpan.', 'error');
    }
  };

  const handleDeleteInvitation = async (slug: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus undangan "${slug}"?`)) return;

    try {
      await api.delete(`/invitations/${slug}`);
      showToast(`Undangan ${slug} berhasil dihapus.`, 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.error || err.message, 'error');
    }
  };

  const handleToggleActive = async (inv: InvitationData) => {
    try {
      await api.put(`/invitations/${inv.slug}`, { isActive: !inv.isActive });
      showToast(`Status undangan ${inv.slug} berhasil diubah.`, 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.error || err.message, 'error');
    }
  };

  const filteredInvitations = invitations.filter(
    (inv) =>
      inv.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.groomName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.brideName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 space-y-8">
      {/* Top Navbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
              Super Admin Dashboard
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Platform Undangan Digital Multi-Tenant — Kelola Klien, Tema, &amp; RSVP
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-2 transition"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>Lihat Website</span>
          </Link>
          <button
            onClick={() => {
              setSelectedInvitation(null);
              setIsFormOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 flex items-center gap-2 shadow-lg shadow-amber-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Undangan</span>
          </button>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white leading-none">{user?.name || 'Super Admin'}</p>
              <p className="text-[10px] text-amber-400 uppercase tracking-wider">{user?.role || 'admin'}</p>
            </div>
            <button
              onClick={() => logout()}
              className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition"
              title="Keluar (Logout)"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <StatsCards stats={stats} />

      {/* Invitations Table Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Daftar Undangan Klien (Tenants)</h2>
            <p className="text-xs text-slate-400">Total {invitations.length} undangan terdaftar</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari slug atau nama pengantin..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-5 py-4">Slug &amp; Pengantin</th>
                <th className="px-5 py-4">Tema &amp; Paket</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Views</th>
                <th className="px-5 py-4 text-center">RSVP</th>
                <th className="px-5 py-4 text-center">Tamu</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredInvitations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    Tidak ada data undangan yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredInvitations.map((inv) => {
                  const theme = THEMES[inv.themeId] || THEMES['rustic'];
                  return (
                    <tr key={inv.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-5 py-4">
                        <div className="font-bold text-white text-sm">
                          {inv.groomName} &amp; {inv.brideName}
                        </div>
                        <div className="font-mono text-[11px] text-amber-400">/{inv.slug}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${theme.badgeBg}`}>
                          {theme.name}
                        </span>
                        <span className="ml-2 uppercase text-[10px] text-slate-400 font-mono">
                          {inv.packageType}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleToggleActive(inv)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                            inv.isActive
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30'
                          }`}
                          title="Klik untuk mengubah status aktif"
                        >
                          {inv.isActive ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              <span>Aktif</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" />
                              <span>Nonaktif</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-center font-mono">{inv.viewsCount}</td>
                      <td className="px-5 py-4 text-center font-mono">
                        <span className="text-emerald-400 font-bold">{inv.rsvps?.length || 0}</span>
                      </td>
                      <td className="px-5 py-4 text-center font-mono">
                        <span className="text-amber-400 font-bold">{inv.guests?.length || 0}</span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Live view button */}
                          <Link
                            to={`/${inv.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
                            title="Buka Halaman Undangan"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          {/* Quick Edit button */}
                          <Link
                            to={`/${inv.slug}?editMode=true`}
                            target="_blank"
                            className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-slate-950 transition"
                            title="Inline Quick Edit"
                          >
                            <PenLine className="w-3.5 h-3.5" />
                          </Link>

                          {/* WA Generator button */}
                          <button
                            onClick={() => {
                              setTargetWaInvitation(inv);
                              setIsWaModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 transition"
                            title="Generate WA Link & Tamu"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Modal button */}
                          <button
                            onClick={() => {
                              setSelectedInvitation(inv);
                              setIsFormOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
                            title="Edit Data Form"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => handleDeleteInvitation(inv.slug)}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition"
                            title="Hapus Undangan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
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
        invitation={targetWaInvitation}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <ToastProvider>
      <AdminDashboardContent />
    </ToastProvider>
  );
}

