'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { StatsCards } from '@/components/admin/StatsCards';
import { InvitationFormModal } from '@/components/admin/InvitationFormModal';
import { WaGeneratorModal } from '@/components/admin/WaGeneratorModal';
import { AnalyticsSummary, InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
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
  PenLine
} from 'lucide-react';
import Link from 'next/link';

function AdminDashboardContent() {
  const { showToast } = useToast();
  const { data: session } = useSession();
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

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [resStats, resInvitations] = await Promise.all([
        fetch('/api/analytics'),
        fetch('/api/invitations'),
      ]);

      const dataStats = await resStats.json();
      const dataInvitations = await resInvitations.json();

      setStats(dataStats);
      setInvitations(dataInvitations);
    } catch (err: any) {
      showToast('Gagal memuat data dashboard.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
        throw new Error(errorData.error || 'Gagal menyimpan data');
      }

      showToast(`Undangan ${formData.slug} berhasil ${isEditing ? 'diperbarui' : 'dibuat'}!`, 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.message || 'Terjadi kesalahan saat menyimpan.', 'error');
    }
  };

  const handleDeleteInvitation = async (slug: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus undangan "${slug}"?`)) return;

    try {
      const res = await fetch(`/api/invitations/${slug}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus');
      showToast(`Undangan ${slug} berhasil dihapus.`, 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleActive = async (inv: InvitationData) => {
    try {
      const res = await fetch(`/api/invitations/${inv.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !inv.isActive }),
      });
      if (!res.ok) throw new Error('Gagal memperbarui status');
      showToast(`Status undangan ${inv.slug} berhasil diubah.`, 'success');
      fetchData();
    } catch (err: any) {
      showToast(err.message, 'error');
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
            Platform Undangan Digital Multi-Tenant — Kelola Klien, Tema, & RSVP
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
            href="/"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-2 transition"
          >
            <Home className="w-4 h-4" />
            <span className="hidden xs:inline">Beranda</span>
          </Link>
          <button
            onClick={() => {
              setSelectedInvitation(null);
              setIsFormOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 flex items-center gap-2 shadow-lg transition"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Buat Undangan Baru</span>
            <span className="sm:hidden">Buat Baru</span>
          </button>

          {/* User Info & Logout */}
          {session?.user && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
                <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-[11px] font-bold text-white leading-none">{session.user.name}</p>
                  <p className="text-[10px] text-amber-400 font-medium capitalize">{(session.user as any).role}</p>
                </div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Cards */}
      <StatsCards stats={stats} />

      {/* Table Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold font-serif text-white">Daftar Undangan Klien</h2>
            <p className="text-xs text-slate-400">Total {filteredInvitations.length} Klien Terdaftar</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Cari slug atau nama pengantin..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-3">
          {filteredInvitations.length === 0 ? (
            <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
              Tidak ada data undangan ditemukan.
            </div>
          ) : (
            filteredInvitations.map((inv) => {
              const theme = THEMES[inv.themeId] || THEMES['rustic'];
              return (
                <div key={inv.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-white text-sm">{inv.groomName} & {inv.brideName}</p>
                      <p className="text-[11px] text-amber-400 font-mono">/{inv.slug}</p>
                    </div>
                    <button
                      onClick={() => handleToggleActive(inv)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition ${
                        inv.isActive
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      }`}
                    >
                      {inv.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {inv.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700">{inv.packageType}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${theme.badgeBg}`}>{theme.name}</span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Eye className="w-3 h-3 text-purple-400" />{inv.viewsCount} views
                    </span>
                    <span className="text-xs text-slate-400">{inv.rsvps?.length || 0} RSVPs</span>
                  </div>

                  {/* Primary actions: full-width row */}
                  <div className="grid grid-cols-2 gap-2">
                    <Link href={`/client-portal/builder/${inv.slug}`}
                      className="py-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition hover:bg-amber-500/30">
                      <Sparkles className="w-3.5 h-3.5" /> Live Builder
                    </Link>
                    <Link href={`/${inv.slug}?editMode=true`} target="_blank"
                      className="py-2 rounded-xl bg-violet-600/20 border border-violet-500/30 text-violet-300 text-xs font-bold flex items-center justify-center gap-1.5 transition hover:bg-violet-600/30">
                      <PenLine className="w-3.5 h-3.5" /> Edit Inline
                    </Link>
                  </div>
                  {/* Secondary actions: icon-only row */}
                  <div className="flex items-center gap-2">
                    <Link href={`/${inv.slug}`} target="_blank"
                      className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden xs:inline">Lihat</span>
                    </Link>
                    <button onClick={() => { setTargetWaInvitation(inv); setIsWaModalOpen(true); }}
                      className="flex-1 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="hidden xs:inline">WA</span>
                    </button>
                    <button onClick={() => { setSelectedInvitation(inv); setIsFormOpen(true); }}
                      className="flex-1 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                      <Edit className="w-3.5 h-3.5" />
                      <span className="hidden xs:inline">Edit</span>
                    </button>
                    <button onClick={() => handleDeleteInvitation(inv.slug)}
                      className="flex-1 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-xs flex items-center justify-center gap-1.5 transition">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Pasangan & Slug</th>
                <th className="p-4">Paket</th>
                <th className="p-4">Tema</th>
                <th className="p-4">Status</th>
                <th className="p-4">Tampilan & RSVP</th>
                <th className="p-4 text-right">Aksi & Kontrol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredInvitations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Tidak ada data undangan ditemukan.
                  </td>
                </tr>
              ) : (
                filteredInvitations.map((inv) => {
                  const theme = THEMES[inv.themeId] || THEMES['rustic'];
                  return (
                    <tr key={inv.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4">
                        <div className="font-bold text-white text-sm">{inv.groomName} & {inv.brideName}</div>
                        <div className="text-[11px] text-amber-400 font-mono mt-0.5">/{inv.slug}</div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-200 border border-slate-700">{inv.packageType}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${theme.badgeBg}`}>{theme.name}</span>
                      </td>
                      <td className="p-4">
                        <button onClick={() => handleToggleActive(inv)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold transition ${
                            inv.isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
                          }`}>
                          {inv.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {inv.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 text-slate-300"><Eye className="w-3.5 h-3.5 text-purple-400" />{inv.viewsCount}</span>
                          <span className="text-slate-600">|</span>
                          <span className="text-slate-300 font-semibold">{inv.rsvps?.length || 0} RSVPs</span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/client-portal/builder/${inv.slug}`}
                            className="p-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/30 hover:bg-amber-500/30 text-amber-300 transition" title="Live Builder">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                          </Link>
                          <Link href={`/${inv.slug}?editMode=true`} target="_blank"
                            className="p-2 rounded-xl bg-violet-600/20 border border-violet-500/30 hover:bg-violet-600/30 text-violet-300 transition" title="Edit Inline">
                            <PenLine className="w-4 h-4" />
                          </Link>
                          <Link href={`/${inv.slug}`} target="_blank"
                            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition" title="Lihat Undangan">
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <button onClick={() => { setTargetWaInvitation(inv); setIsWaModalOpen(true); }}
                            className="p-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 transition" title="WA Generator">
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          <button onClick={() => { setSelectedInvitation(inv); setIsFormOpen(true); }}
                            className="p-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 transition" title="Edit">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteInvitation(inv.slug)}
                            className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 transition" title="Hapus">
                            <Trash2 className="w-4 h-4" />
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
