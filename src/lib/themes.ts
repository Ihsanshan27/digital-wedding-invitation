import { ThemeId } from './types';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  previewBg: string;
  previewText: string;
  badgeBg: string;
  bgGradient: string;
  cardBg: string;
  textPrimary: string;
  textSecondary: string;
  accentColor: string;
  accentHover: string;
  borderColor: string;
  fontHeading: string;
  fontBody: string;
  coverBg: string;
  buttonBg: string;
  buttonText: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'rustic': {
    id: 'rustic',
    name: 'Rustic Earth',
    description: 'Nuansa hangat kayu, terakota, dan dedaunan alami yang elegan',
    previewBg: 'bg-[#593a2c]',
    previewText: 'text-[#e6cbb3]',
    badgeBg: 'bg-[#84533a] text-white',
    bgGradient: 'bg-gradient-to-b from-[#fdfbf7] via-[#f7f2e8] to-[#ebdcc5]',
    cardBg: 'bg-white/80 backdrop-blur-md shadow-lg border border-[#dcc09c]',
    textPrimary: 'text-[#593a2c]',
    textSecondary: 'text-[#84533a]',
    accentColor: 'text-[#b78354]',
    accentHover: 'hover:bg-[#a36d44]',
    borderColor: 'border-[#dcc09c]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
    coverBg: 'bg-[#593a2c]/90 text-[#fdfbf7]',
    buttonBg: 'bg-[#84533a] hover:bg-[#6d4533]',
    buttonText: 'text-white',
  },
  'elegant-gold': {
    id: 'elegant-gold',
    name: 'Elegant Gold',
    description: 'Kemewahan emas klasik dipadukan dengan kilau hangat nan mewah',
    previewBg: 'bg-[#1a1810]',
    previewText: 'text-[#f5b81a]',
    badgeBg: 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-bold',
    bgGradient: 'bg-gradient-to-b from-[#12110c] via-[#1c1a12] to-[#0f0e0a]',
    cardBg: 'bg-[#1d1b14]/90 backdrop-blur-md shadow-2xl border border-amber-500/30 text-amber-50',
    textPrimary: 'text-amber-100',
    textSecondary: 'text-amber-300/80',
    accentColor: 'text-amber-400',
    accentHover: 'hover:bg-amber-500',
    borderColor: 'border-amber-500/30',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
    coverBg: 'bg-[#0f0e0a]/95 text-amber-100',
    buttonBg: 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600',
    buttonText: 'text-slate-950 font-semibold',
  },
  'minimalist-floral': {
    id: 'minimalist-floral',
    name: 'Minimalist Sage Floral',
    description: 'Desain bersih, modern, dan segar dengan aksen sage green & floral pastel',
    previewBg: 'bg-[#3f5043]',
    previewText: 'text-[#e2ece5]',
    badgeBg: 'bg-[#4a5d4e] text-emerald-50',
    bgGradient: 'bg-gradient-to-b from-[#f4f7f5] via-[#eaf0ec] to-[#d8e3dc]',
    cardBg: 'bg-white/90 backdrop-blur-md shadow-md border border-[#c3d3c8]',
    textPrimary: 'text-[#2a382e]',
    textSecondary: 'text-[#4a5d4e]',
    accentColor: 'text-[#3f5043]',
    accentHover: 'hover:bg-[#2d3a30]',
    borderColor: 'border-[#c3d3c8]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
    coverBg: 'bg-[#2a382e]/90 text-[#f4f7f5]',
    buttonBg: 'bg-[#3f5043] hover:bg-[#2a382e]',
    buttonText: 'text-white',
  },
  'romantic-rose': {
    id: 'romantic-rose',
    name: 'Romantic Rose Gold',
    description: 'Nuansa romantis merah muda merona dengan aksen rose gold manis',
    previewBg: 'bg-[#99183d]',
    previewText: 'text-[#fbaec1]',
    badgeBg: 'bg-[#db2859] text-white',
    bgGradient: 'bg-gradient-to-b from-[#fff5f7] via-[#ffeef2] to-[#ffd6e0]',
    cardBg: 'bg-white/85 backdrop-blur-md shadow-lg border border-[#fbaec1]',
    textPrimary: 'text-[#801838]',
    textSecondary: 'text-[#b81944]',
    accentColor: 'text-[#ee4b77]',
    accentHover: 'hover:bg-[#db2859]',
    borderColor: 'border-[#fbaec1]',
    fontHeading: 'font-serif',
    fontBody: 'font-sans',
    coverBg: 'bg-[#801838]/90 text-[#fff5f7]',
    buttonBg: 'bg-[#ee4b77] hover:bg-[#db2859]',
    buttonText: 'text-white',
  },
  'modern-dark': {
    id: 'modern-dark',
    name: 'Modern Midnight',
    description: 'Tampilan serba gelap yang futuristik dan kontras tinggi dengan glow berkilau',
    previewBg: 'bg-[#0b0f19]',
    previewText: 'text-cyan-400',
    badgeBg: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
    bgGradient: 'bg-gradient-to-b from-[#0b0f19] via-[#111827] to-[#030712]',
    cardBg: 'bg-slate-900/90 backdrop-blur-md shadow-2xl border border-slate-700/60 text-slate-100',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-400',
    accentColor: 'text-cyan-400',
    accentHover: 'hover:bg-cyan-500',
    borderColor: 'border-slate-700/60',
    fontHeading: 'font-sans',
    fontBody: 'font-sans',
    coverBg: 'bg-slate-950/95 text-slate-100',
    buttonBg: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700',
    buttonText: 'text-white font-medium',
  }
};
