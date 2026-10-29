export type ThemeId = 'rustic' | 'elegant-gold' | 'minimalist-floral' | 'romantic-rose' | 'modern-dark';

export interface GalleryItem {
  url: string;
  caption?: string;
}

export interface BankAccountItem {
  bankName: string;
  accountNumber: string;
  holderName: string;
  qrisUrl?: string;
}

export interface LoveStoryItem {
  year: string;
  title: string;
  content: string;
}

export interface InvitationData {
  id: string;
  slug: string;
  themeId: ThemeId;
  packageType: 'basic' | 'premium' | 'vip';
  isActive: boolean;
  expiresAt?: string | null;
  viewsCount: number;

  groomName: string;
  groomFullName: string;
  groomParents: string;
  groomInstagram?: string | null;
  groomPhoto?: string | null;

  brideName: string;
  brideFullName: string;
  brideParents: string;
  brideInstagram?: string | null;
  bridePhoto?: string | null;

  akadTitle?: string | null;
  akadDate: string;
  akadTime: string;
  akadLocation: string;
  akadAddress: string;
  akadMapUrl?: string | null;

  resepTitle?: string | null;
  resepDate: string;
  resepTime: string;
  resepLocation: string;
  resepAddress: string;
  resepMapUrl?: string | null;

  dressCode?: string | null;
  streamingUrl?: string | null;

  musicUrl?: string | null;
  coverImageUrl?: string | null;
  videoUrl?: string | null;
  heroTitle?: string | null;
  greetingTitle?: string | null;
  greetingText?: string | null;
  closingText?: string | null;
  quoteText?: string | null;
  quoteSource?: string | null;

  qrisImageUrl?: string | null;
  giftRecipient?: string | null;
  giftPhone?: string | null;
  giftAddress?: string | null;

  galleryImages: GalleryItem[];
  bankAccounts: BankAccountItem[];
  loveStory: LoveStoryItem[];

  createdAt: string;
  updatedAt: string;

  rsvps?: RsvpData[];
  guests?: GuestData[];
}

export interface GuestData {
  id: string;
  invitationId: string;
  name: string;
  phoneNumber?: string | null;
  slugToken?: string | null;
  greeting?: string | null;
  createdAt: string;
}

export interface RsvpData {
  id: string;
  invitationId: string;
  guestName: string;
  attendanceStatus: 'HADIR' | 'TIDAK_HADIR' | 'RAGU';
  paxCount: number;
  wishMessage: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalClients: number;
  activeInvitations: number;
  totalRsvps: number;
  totalViews: number;
}
