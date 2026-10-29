import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Anda harus login terlebih dahulu.' }, { status: 401 });
    }

    const role = (session.user as any).role;
    const userId = (session.user as any).id;

    let invitations;
    if (role === 'admin') {
      // Super Admin sees all invitations
      invitations = await prisma.invitation.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          rsvps: true,
          guests: true,
        },
      });
    } else {
      // Client sees ONLY their own invitations
      invitations = await prisma.invitation.findMany({
        where: {
          OR: [
            { userId: userId },
            { user: { email: session.user.email || '' } }
          ]
        },
        orderBy: { createdAt: 'desc' },
        include: {
          rsvps: true,
          guests: true,
        },
      });
    }

    const parsed = invitations.map((inv) => ({
      ...inv,
      galleryImages: JSON.parse(inv.galleryImages || '[]'),
      bankAccounts: JSON.parse(inv.bankAccounts || '[]'),
      loveStory: JSON.parse(inv.loveStory || '[]'),
    }));

    return NextResponse.json(parsed);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Anda harus login terlebih dahulu.' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();

    const {
      slug,
      groomName,
      groomFullName,
      groomParents,
      brideName,
      brideFullName,
      brideParents,
      akadTitle,
      akadDate,
      akadTime,
      akadLocation,
      akadAddress,
      resepTitle,
      resepDate,
      resepTime,
      resepLocation,
      resepAddress,
      dressCode,
      streamingUrl,
      themeId,
      packageType,
      musicUrl,
      coverImageUrl,
      videoUrl,
      heroTitle,
      greetingTitle,
      greetingText,
      closingText,
      quoteText,
      quoteSource,
      qrisImageUrl,
      giftRecipient,
      giftPhone,
      giftAddress,
      galleryImages,
      bankAccounts,
      loveStory,
    } = body;

    // Validate slug uniqueness
    const cleanSlug = (slug || `${groomName}-${brideName}`)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');

    const existing = await prisma.invitation.findUnique({
      where: { slug: cleanSlug },
    });

    if (existing) {
      return NextResponse.json({ error: 'Slug undangan sudah digunakan. Gunakan slug lain.' }, { status: 400 });
    }

    const newInvitation = await prisma.invitation.create({
      data: {
        userId: userId, // Automatically scope invitation to current logged in user
        slug: cleanSlug,
        groomName: groomName || 'Pengantin Pria',
        groomFullName: groomFullName || groomName || 'Nama Lengkap Pria',
        groomParents: groomParents || 'Putra dari Bp. & Ibu',
        brideName: brideName || 'Pengantin Wanita',
        brideFullName: brideFullName || brideName || 'Nama Lengkap Wanita',
        brideParents: brideParents || 'Putri dari Bp. & Ibu',
        akadTitle: akadTitle || 'Akad Nikah',
        akadDate: akadDate ? new Date(akadDate) : new Date(),
        akadTime: akadTime || '08.00 WIB - Selesai',
        akadLocation: akadLocation || 'Masjid Agung',
        akadAddress: akadAddress || 'Alamat Lokasi Akad',
        resepTitle: resepTitle || 'Resepsi Pernikahan',
        resepDate: resepDate ? new Date(resepDate) : new Date(),
        resepTime: resepTime || '11.00 WIB - Selesai',
        resepLocation: resepLocation || 'Gedung Serbaguna',
        resepAddress: resepAddress || 'Alamat Lokasi Resepsi',
        dressCode: dressCode || null,
        streamingUrl: streamingUrl || null,
        themeId: themeId || 'rustic',
        packageType: packageType || 'premium',
        musicUrl: musicUrl || 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=beautiful-wedding-piano-113264.mp3',
        coverImageUrl: coverImageUrl || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200',
        videoUrl: videoUrl || null,
        heroTitle: heroTitle || 'The Wedding Of',
        greetingTitle: greetingTitle || 'Bismillahirrahmanirrahim',
        greetingText: greetingText || null,
        closingText: closingText || null,
        quoteText: quoteText || 'Dan di antara tanda-tanda kebesaran-Nya...',
        quoteSource: quoteSource || 'QS. Ar-Rum: 21',
        qrisImageUrl: qrisImageUrl || null,
        giftRecipient: giftRecipient || null,
        giftPhone: giftPhone || null,
        giftAddress: giftAddress || null,
        galleryImages: JSON.stringify(galleryImages || []),
        bankAccounts: JSON.stringify(bankAccounts || []),
        loveStory: JSON.stringify(loveStory || []),
      },
    });

    return NextResponse.json({
      ...newInvitation,
      galleryImages: JSON.parse(newInvitation.galleryImages || '[]'),
      bankAccounts: JSON.parse(newInvitation.bankAccounts || '[]'),
      loveStory: JSON.parse(newInvitation.loveStory || '[]'),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
