'use client';

import React from 'react';
import { InvitationData } from '@/lib/types';
import { THEMES } from '@/lib/themes';

interface ThemeContainerProps {
  invitation: InvitationData;
  children: React.ReactNode;
}

export function ThemeContainer({ invitation, children }: ThemeContainerProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];

  return (
    <div className={`min-h-screen w-full ${theme.bgGradient} ${theme.fontBody} selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden`}>
      <div className="max-w-md md:max-w-4xl mx-auto shadow-2xl min-h-screen relative">
        {children}
      </div>
    </div>
  );
}
