'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { ToastProvider } from '@/components/ui/Toast';
import { InvitationRenderer } from '@/components/invitation/InvitationRenderer';
import { Heart, Loader2, AlertTriangle, ArrowLeft, PenLine, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

function InvitationContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();

  const slug = params?.clientSlug as string;
  const guestName = searchParams?.get('to') || undefined;
  const editModeRequested = searchParams?.get('editMode') === 'true';

  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Only allow edit mode for authenticated admin or client users
  const isAuthenticated =
    sessionStatus === 'authenticated' &&
    (session?.user as any)?.role &&
    ['admin', 'client'].includes((session?.user as any).role);
  const isEditMode = editModeRequested && isAuthenticated;
  // Flag for "requested but not authorised" — show a friendly warning
  const isEditBlocked = editModeRequested && sessionStatus !== 'loading' && !isAuthenticated;

  useEffect(() => {
    if (!slug) return;

    fetch(`/api/invitations/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Undangan tidak ditemukan atau sudah tidak aktif.');
        return res.json();
      })
      .then((data) => {
        setInvitation(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [slug]);

  // Loading state — also wait for session if edit mode was requested
  if (loading || (editModeRequested && sessionStatus === 'loading')) {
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
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Edit mode blocked: user not logged in */}
      {isEditBlocked && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl p-4">
          <div className="max-w-sm w-full bg-slate-900 border border-rose-500/30 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-serif">Akses Edit Ditolak</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Mode Edit Inline hanya tersedia untuk Admin &amp; Klien yang sudah masuk (login).
                Silakan login terlebih dahulu.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/login"
                className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition text-center"
              >
                Masuk / Login
              </Link>
              <Link
                href={`/${slug}`}
                className="w-full py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs hover:bg-slate-700 transition text-center"
              >
                Lihat Undangan Saja
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Edit Mode active indicator badge (small, bottom-right) */}
      {isEditMode && (
        <div className="fixed bottom-4 right-4 z-[9998] flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold shadow-lg pointer-events-none select-none">
          <PenLine className="w-3 h-3" />
          Edit Mode Aktif
        </div>
      )}

      <InvitationRenderer
        invitation={invitation}
        guestName={guestName}
        isEditMode={isEditMode}
      />
    </>
  );
}

export default function ClientInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-amber-400" />
          <p className="text-sm text-slate-400 font-medium">Memuat Undangan Digital...</p>
        </div>
      }
    >
      <InvitationContent />
    </Suspense>
  );
}
