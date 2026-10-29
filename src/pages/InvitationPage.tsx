import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { InvitationData } from '@/lib/types';
import { ToastProvider } from '@/components/ui/Toast';
import { InvitationRenderer } from '@/components/invitation/InvitationRenderer';
import { Heart, Loader2, AlertTriangle, ArrowLeft, PenLine, ShieldAlert } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/authContext';

export default function InvitationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const guestName = searchParams.get('to') || undefined;
  const editModeRequested = searchParams.get('editMode') === 'true';

  const { user, loading: authLoading } = useAuth();
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!user && ['admin', 'client'].includes(user.role);
  const isEditMode = editModeRequested && isAuthenticated;
  const isEditBlocked = editModeRequested && !authLoading && !isAuthenticated;

  useEffect(() => {
    if (!slug) return;

    api
      .get(`/invitations/${slug}`)
      .then((res) => {
        setInvitation(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Undangan tidak ditemukan atau sudah tidak aktif.');
        setLoading(false);
      });
  }, [slug]);

  if (loading || (editModeRequested && authLoading)) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-amber-400" />
        <p className="text-sm text-slate-400 font-medium">Memuat Undangan Digital...</p>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="p-4 rounded-full bg-rose-500/20 text-rose-400">
          <AlertTriangle className="w-12 h-12" />
        </div>
        <div className="space-y-2 max-w-md">
          <h1 className="text-2xl font-bold font-serif text-rose-300">Undangan Tidak Ditemukan</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {error || 'Link undangan ini tidak valid atau telah dinonaktifkan oleh penyelenggara.'}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <ToastProvider>
      {/* Edit Mode Notice Banner */}
      {isEditMode && (
        <div className="sticky top-0 z-50 bg-amber-500 text-slate-950 px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold shadow-lg">
          <div className="flex items-center gap-2">
            <PenLine className="w-4 h-4 shrink-0" />
            <span>
              Mode Edit Aktif — Anda login sebagai <strong>{user?.name}</strong>. Klik ikon ✏️ di setiap elemen untuk mengedit.
            </span>
          </div>
          <Link
            to={user?.role === 'admin' ? '/admin' : '/client-portal'}
            className="px-3 py-1 rounded-full bg-slate-950 text-amber-400 hover:bg-slate-900 transition shrink-0"
          >
            Dashboard
          </Link>
        </div>
      )}

      {/* Edit Blocked Warning */}
      {isEditBlocked && (
        <div className="sticky top-0 z-50 bg-rose-600 text-white px-4 py-2 flex items-center justify-between gap-3 text-xs font-medium shadow-lg">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Mode edit hanya dapat diakses setelah Anda login ke akun Admin atau Klien.</span>
          </div>
          <Link
            to={`/login?callbackUrl=/${slug}?editMode=true`}
            className="px-3 py-1 rounded-full bg-white text-rose-700 font-bold hover:bg-rose-100 transition shrink-0"
          >
            Login
          </Link>
        </div>
      )}

      <InvitationRenderer
        initialInvitation={invitation}
        guestName={guestName}
        isEditMode={isEditMode}
      />
    </ToastProvider>
  );
}

