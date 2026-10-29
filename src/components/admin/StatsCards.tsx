'use client';

import React from 'react';
import { Users, MailCheck, MessageSquare, Eye } from 'lucide-react';
import { AnalyticsSummary } from '@/lib/types';

interface StatsCardsProps {
  stats: AnalyticsSummary;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Total Klien / Undangan',
      value: stats.totalClients,
      subtitle: 'Semua acara terdaftar',
      icon: Users,
      color: 'from-blue-600 to-indigo-600',
      textColor: 'text-blue-400',
    },
    {
      title: 'Undangan Aktif',
      value: stats.activeInvitations,
      subtitle: 'Siap diakses tamu',
      icon: MailCheck,
      color: 'from-emerald-600 to-teal-600',
      textColor: 'text-emerald-400',
    },
    {
      title: 'Total RSVP & Ucapan',
      value: stats.totalRsvps,
      subtitle: 'Terkumpul dari tamu',
      icon: MessageSquare,
      color: 'from-amber-500 to-orange-600',
      textColor: 'text-amber-400',
    },
    {
      title: 'Total Tampilan Halaman',
      value: stats.totalViews,
      subtitle: 'Kunjungan Halaman Tamu',
      icon: Eye,
      color: 'from-purple-600 to-pink-600',
      textColor: 'text-purple-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-col justify-between space-y-3 sm:space-y-4 hover:border-slate-700 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 leading-tight">
                {card.title}
              </span>
              <div className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg shrink-0`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                {card.value.toLocaleString()}
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 sm:mt-1">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
