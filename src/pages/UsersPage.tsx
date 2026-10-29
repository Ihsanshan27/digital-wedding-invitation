import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  ShieldCheck,
  Users,
  Plus,
  Trash2,
  ChevronLeft,
  LogOut,
  Loader2,
  RefreshCw,
  UserCog,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'client';
  createdAt: string;
}

// ── Modal: Tambah User Baru ──────────────────────────────────────────────────

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; email: string; password: string; role: string }) => Promise<void>;
}

function AddUserModal({ isOpen, onClose, onSave }: AddUserModalProps) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [showPass, setShowPass] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setForm({ name: '', email: '', password: '', role: 'client' });
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">Tambah User Baru</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Nama Lengkap</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Misal: Budi Santoso"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Alamat Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="user@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Min. 6 karakter"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400 transition"
            >
              <option value="client">Client</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm font-semibold text-slate-300 hover:text-white transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-sm font-bold hover:from-amber-400 hover:to-yellow-400 disabled:opacity-60 transition"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSaving ? 'Menyimpan...' : 'Buat User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

function UsersPageContent() {
  const { showToast } = useToast();
  const { user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Auth guard
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login?callbackUrl=/admin/users');
      } else if (user.role !== 'admin') {
        navigate('/client-portal');
      }
    }
  }, [user, authLoading, navigate]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err: any) {
      showToast('Gagal memuat daftar user.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const handleToggleRole = async (u: UserProfile) => {
    const nextRole = u.role === 'admin' ? 'client' : 'admin';
    setTogglingId(u.id);

    // Optimistic update
    setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, role: nextRole } : item)));

    try {
      await api.put(`/users/${u.id}/role`, { role: nextRole });
      showToast(`Role ${u.name} diubah ke "${nextRole}".`, 'success');
    } catch (err: any) {
      // Revert
      setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, role: u.role } : item)));
      showToast(err.response?.data?.error || err.message, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteUser = async (u: UserProfile) => {
    if (!confirm(`Yakin hapus user "${u.name}" (${u.email})? Aksi ini tidak bisa dibatalkan.`)) return;
    setDeletingId(u.id);

    try {
      await api.delete(`/users/${u.id}`);
      setUsers((prev) => prev.filter((item) => item.id !== u.id));
      showToast(`User ${u.name} berhasil dihapus.`, 'success');
    } catch (err: any) {
      showToast(err.response?.data?.error || err.message, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddUser = async (data: { name: string; email: string; password: string; role: string }) => {
    try {
      const res = await api.post('/users', data);
      setUsers((prev) => [res.data, ...prev]);
      showToast(`User ${data.email} berhasil dibuat!`, 'success');
    } catch (err: any) {
      showToast(err.response?.data?.error || err.message, 'error');
      throw err;
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 space-y-8">
      {/* Navbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
              Manajemen User
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Kelola akun pengguna dan hak akses role admin / client
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={fetchUsers}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/admin"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-2 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Dashboard
          </Link>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 flex items-center gap-2 shadow-lg shadow-amber-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            Tambah User
          </button>

          {/* Profile + Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white leading-none">{user?.name || 'Super Admin'}</p>
              <p className="text-[10px] text-amber-400 uppercase tracking-wider">{user?.role || 'admin'}</p>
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

      {/* Table */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white">Daftar Pengguna</h2>
          <p className="text-xs text-slate-400">Total {users.length} user terdaftar</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-5 py-4">Nama</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Bergabung</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                    Memuat data...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    Belum ada user terdaftar.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition">
                    {/* Nama */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
                          <span className="text-amber-400 font-bold text-xs">
                            {u.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm leading-none">{u.name}</p>
                          {u.id === user?.id && (
                            <span className="text-[9px] text-amber-400 font-mono uppercase tracking-wider">
                              (Anda)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-5 py-4 font-mono text-slate-400">{u.email}</td>

                    {/* Role toggle */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggleRole(u)}
                        disabled={togglingId === u.id || u.id === user?.id}
                        title={
                          u.id === user?.id
                            ? 'Tidak dapat mengubah role akun sendiri'
                            : `Klik untuk ubah ke ${u.role === 'admin' ? 'client' : 'admin'}`
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold border transition ${
                          togglingId === u.id
                            ? 'opacity-50 cursor-wait'
                            : u.id === user?.id
                            ? 'cursor-default'
                            : 'cursor-pointer'
                        } ${
                          u.role === 'admin'
                            ? 'bg-amber-500/15 text-amber-400 border-amber-500/40 hover:bg-amber-500/25'
                            : 'bg-sky-500/15 text-sky-400 border-sky-500/40 hover:bg-sky-500/25'
                        }`}
                      >
                        {togglingId === u.id ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Mengubah...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3 h-3" />
                            <span className="capitalize">{u.role}</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Join date */}
                    <td className="px-5 py-4 text-slate-400 font-mono">{formatDate(u.createdAt)}</td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={deletingId === u.id || u.id === user?.id}
                        title={
                          u.id === user?.id
                            ? 'Tidak dapat menghapus akun sendiri'
                            : `Hapus user ${u.name}`
                        }
                        className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {deletingId === u.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddUser}
      />
    </div>
  );
}

export default function UsersPage() {
  return (
    <ToastProvider>
      <UsersPageContent />
    </ToastProvider>
  );
}

