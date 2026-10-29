'use client';

import React, { useState } from 'react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';
import { ToastProvider } from '@/components/ui/Toast';
import { ThemeContainer } from '@/components/invitation/ThemeContainer';
import { CoverScreen } from '@/components/invitation/CoverScreen';
import { GreetingSection } from '@/components/invitation/GreetingSection';
import { BrideGroomSection } from '@/components/invitation/BrideGroomSection';
import { EventSection } from '@/components/invitation/EventSection';
import { LoveStorySection } from '@/components/invitation/LoveStorySection';
import { GallerySection } from '@/components/invitation/GallerySection';
import { DigitalEnvelopeSection } from '@/components/invitation/DigitalEnvelopeSection';
import { RsvpSection } from '@/components/invitation/RsvpSection';
import { AudioPlayer } from '@/components/invitation/AudioPlayer';
import { InlineEditProvider } from '@/components/invitation/InlineEditContext';
import { InlineEditToolbar } from '@/components/invitation/InlineEditToolbar';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

interface InvitationRendererProps {
  invitation: InvitationData;
  guestName?: string;
  isPreviewMode?: boolean;
  isEditMode?: boolean;
}

export function InvitationRenderer({
  invitation,
  guestName,
  isPreviewMode = false,
  isEditMode = false,
}: InvitationRendererProps) {
  const [isOpened, setIsOpened] = useState(isPreviewMode || isEditMode ? true : false);
  const [liveInvitation, setLiveInvitation] = useState<InvitationData>(invitation);
  const theme = THEMES[liveInvitation.themeId] || THEMES['rustic'];

  const handleSaveSuccess = (updated: InvitationData) => {
    setLiveInvitation(updated);
  };

  return (
    <InlineEditProvider
      invitation={liveInvitation}
      isEditMode={isEditMode}
      onSaveSuccess={handleSaveSuccess}
    >
      <ToastProvider>
        {/* Inline Edit Floating Toolbar */}
        {isEditMode && <InlineEditToolbar invitationSlug={liveInvitation.slug} />}

        <ThemeContainer invitation={liveInvitation}>
          {/* Cover Overlay */}
          {!isOpened && (
            <CoverScreen
              invitation={liveInvitation}
              guestName={guestName}
              onOpen={() => setIsOpened(true)}
            />
          )}

          {/* Floating Audio Player */}
          {!isPreviewMode && !isEditMode && (
            <AudioPlayer musicUrl={liveInvitation.musicUrl} autoPlayTrigger={isOpened} />
          )}

          {/* Cover Reset Button when in Preview Mode */}
          {isPreviewMode && isOpened && (
            <button
              onClick={() => setIsOpened(false)}
              className="fixed top-4 right-4 z-40 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold shadow-xl hover:bg-slate-800 transition"
            >
              Lihat Sampul Cover ✉️
            </button>
          )}

          {/* Main Invitation Content */}
          <main
            className={`transition-opacity duration-700 ${
              isOpened ? 'opacity-100' : 'opacity-0 h-screen overflow-hidden'
            } ${isEditMode ? 'pt-16' : ''}`}
          >
            {/* Header Banner */}
            <div className="py-6 sm:py-8 px-4 text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <Heart className="w-3.5 h-3.5 fill-current" />
                {liveInvitation.heroTitle || 'The Wedding Of'}
              </div>
              <h1 className={`text-3xl sm:text-5xl lg:text-6xl font-serif font-bold ${theme.textPrimary} leading-tight`}>
                {liveInvitation.groomName || 'Pria'} &amp; {liveInvitation.brideName || 'Wanita'}
              </h1>
            </div>

            <GreetingSection invitation={liveInvitation} />
            <BrideGroomSection invitation={liveInvitation} />
            <EventSection invitation={liveInvitation} />
            <LoveStorySection invitation={liveInvitation} />
            <GallerySection invitation={liveInvitation} />
            <DigitalEnvelopeSection invitation={liveInvitation} />
            <RsvpSection
              invitation={liveInvitation}
              initialGuestName={guestName}
              initialRsvps={liveInvitation.rsvps}
            />

            {/* Footer */}
            <footer className="py-12 px-4 text-center border-t border-white/10 space-y-3">
              <p className={`text-xl font-serif font-bold ${theme.textPrimary}`}>
                {liveInvitation.groomName} &amp; {liveInvitation.brideName}
              </p>
              <p className={`text-xs ${theme.textSecondary}`}>
                Terima kasih atas doa &amp; kehadiran Bapak/Ibu/Saudara/i.
              </p>
              <div className="pt-4">
                <Link
                  href="/"
                  className="text-[10px] uppercase tracking-widest text-slate-400 hover:text-amber-400 transition"
                >
                  NikahLink SaaS Platform Undangan Digital Multi-Tenant
                </Link>
              </div>
            </footer>
          </main>
        </ThemeContainer>
      </ToastProvider>
    </InlineEditProvider>
  );
}
