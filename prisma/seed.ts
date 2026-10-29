import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 12);
  const clientPassword = await bcrypt.hash('client123', 12);

  // 1. Create Admin & Client Profiles
  const adminUser = await prisma.profile.upsert({
    where: { email: 'admin@weddingapp.com' },
    update: { password: adminPassword },
    create: {
      email: 'admin@weddingapp.com',
      password: adminPassword,
      role: 'admin',
      name: 'Super Admin',
    },
  });

  const clientUser = await prisma.profile.upsert({
    where: { email: 'romeo@weddingapp.com' },
    update: { password: clientPassword },
    create: {
      email: 'romeo@weddingapp.com',
      password: clientPassword,
      role: 'client',
      name: 'Romeo & Juliet',
    },
  });

  // 2. Create Wedding Invitations
  const invitation1 = await prisma.invitation.upsert({
    where: { slug: 'romeo-juliet' },
    update: {},
    create: {
      userId: clientUser.id,
      slug: 'romeo-juliet',
      themeId: 'rustic',
      packageType: 'vip',
      isActive: true,
      viewsCount: 142,

      // Groom Details
      groomName: 'Romeo',
      groomFullName: 'Romeo Montague',
      groomParents: 'Putra dari Bapak Lord Montague & Ibu Lady Montague',
      groomInstagram: '@romeo_montague',
      groomPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800',

      // Bride Details
      brideName: 'Juliet',
      brideFullName: 'Juliet Capulet',
      brideParents: 'Putri dari Bapak Lord Capulet & Ibu Lady Capulet',
      brideInstagram: '@juliet_capulet',
      bridePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800',

      // Event Details
      akadDate: new Date('2026-11-20T08:00:00Z'),
      akadTime: '08.00 - 10.00 WIB',
      akadLocation: 'Masjid Agung Al-Azhar',
      akadAddress: 'Jl. Sisingamangaraja No.1, Kebayoran Baru, Jakarta Selatan',
      akadMapUrl: 'https://maps.google.com/?q=Masjid+Agung+Al-Azhar',

      resepDate: new Date('2026-11-20T11:00:00Z'),
      resepTime: '11.00 - 14.00 WIB',
      resepLocation: 'Grand Ballroom Hotel Mulia',
      resepAddress: 'Jl. Asia Afrika No.1, Gelora, Senayan, Jakarta Pusat',
      resepMapUrl: 'https://maps.google.com/?q=Hotel+Mulia+Jakarta',

      musicUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=beautiful-wedding-piano-113264.mp3',
      coverImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200',

      quoteText: 'Dan di antara tanda-tanda (kebesaran-Nya) ialah Dia menciptakan pasangan-pasangan untukmu dari meksud jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
      quoteSource: 'QS. Ar-Rum: 21',

      galleryImages: JSON.stringify([
        { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800', caption: 'Pre-wedding Moment' },
        { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=800', caption: 'Walking Together' },
        { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=800', caption: 'Love Story' },
        { url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=800', caption: 'The Announcement' },
        { url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=800', caption: 'Forever & Always' },
        { url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&q=80&w=800', caption: 'Sunset Promise' }
      ]),

      bankAccounts: JSON.stringify([
        { bankName: 'Bank BCA', accountNumber: '8830192831', holderName: 'Romeo Montague', qrisUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=BCA-8830192831-Romeo' },
        { bankName: 'Bank Mandiri', accountNumber: '1370001294829', holderName: 'Juliet Capulet', qrisUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=Mandiri-1370001294829-Juliet' },
        { bankName: 'GoPay / OVO', accountNumber: '081298765432', holderName: 'Romeo Montague' }
      ]),

      loveStory: JSON.stringify([
        { year: '2021', title: 'Pertemuan Pertama', content: 'Kami pertama kali bertemu saat acara bakti sosial mahasiswa di Jakarta.' },
        { year: '2023', title: 'Komitmen Bersama', content: 'Setelah 2 tahun saling mengenal dan tumbuh bersama, kami memutuskan melangkah ke jenjang yang lebih serius.' },
        { year: '2025', title: 'Lamaran Resmi', content: 'Keluarga besar bertemu dalam suasana hangat untuk meresmikan ikatan suci kami.' }
      ])
    }
  });

  const invitation2 = await prisma.invitation.upsert({
    where: { slug: 'reza-nisa' },
    update: {},
    create: {
      userId: adminUser.id,
      slug: 'reza-nisa',
      themeId: 'elegant-gold',
      packageType: 'premium',
      isActive: true,
      viewsCount: 89,

      groomName: 'Reza',
      groomFullName: 'Reza Rahadian, S.T.',
      groomParents: 'Putra dari Bapak H. Ahmad & Ibu Hj. Siti',
      groomInstagram: '@rezarahadian',
      groomPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=800',

      brideName: 'Nisa',
      brideFullName: 'Khairunnisa, S.Ked.',
      brideParents: 'Putri dari Bapak Dr. H. Bambang & Ibu Hj. Farida',
      brideInstagram: '@nisa_khairu',
      bridePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800',

      akadDate: new Date('2026-12-12T09:00:00Z'),
      akadTime: '09.00 - 11.00 WIB',
      akadLocation: 'Masjid Ramlie Musofa',
      akadAddress: 'Danau Sunter Selatan No.1, Jakarta Utara',
      akadMapUrl: 'https://maps.google.com/?q=Masjid+Ramlie+Musofa',

      resepDate: new Date('2026-12-12T13:00:00Z'),
      resepTime: '13.00 - 17.00 WIB',
      resepLocation: 'Balai Kartini Convention Hall',
      resepAddress: 'Jl. Jend. Gatot Subroto No.18, Jakarta Selatan',
      resepMapUrl: 'https://maps.google.com/?q=Balai+Kartini',

      musicUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=beautiful-wedding-piano-113264.mp3',
      coverImageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=1200',

      quoteText: 'Mencintai bukan tentang bagaimana kita saling memandang, tapi bagaimana kita memandang bersama ke satu arah yang sama.',
      quoteSource: 'Antoine de Saint-Exupéry',

      galleryImages: JSON.stringify([
        { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=800', caption: 'Golden Hour' },
        { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800', caption: 'Sweet Smile' }
      ]),

      bankAccounts: JSON.stringify([
        { bankName: 'Bank BNI', accountNumber: '098123847', holderName: 'Reza Rahadian' }
      ]),

      loveStory: JSON.stringify([
        { year: '2022', title: 'Awal Cerita', content: 'Dikenalkan oleh sahabat dekat di kampus.' }
      ])
    }
  });

  // 3. Populate Guests
  const guests = [
    { name: 'Budi Santoso', phoneNumber: '6281234567890', greeting: 'Keluarga Besar Budi Santoso' },
    { name: 'Siti Rahma', phoneNumber: '6281987654321', greeting: 'Siti & Partner' },
    { name: 'Andi Wijaya', phoneNumber: '6285678901234', greeting: 'Teman SMA 28' },
    { name: 'Dewi Lestari', phoneNumber: '6287890123456', greeting: 'Keluarga Besar Lestari' },
  ];

  for (const g of guests) {
    await prisma.guest.create({
      data: {
        invitationId: invitation1.id,
        name: g.name,
        phoneNumber: g.phoneNumber,
        greeting: g.greeting,
        slugToken: g.name.toLowerCase().replace(/\s+/g, '-'),
      }
    });
  }

  // 4. Populate RSVPs & Wishes
  const rsvps = [
    { guestName: 'Budi Santoso', attendanceStatus: 'HADIR', paxCount: 2, wishMessage: 'Selamat Romeo & Juliet! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Aamiin.' },
    { guestName: 'Siti Rahma', attendanceStatus: 'HADIR', paxCount: 1, wishMessage: 'Happy wedding ya guys! Semoga langgeng sampai kakek nenek 🎉❤️' },
    { guestName: 'Andi Wijaya', attendanceStatus: 'TIDAK_HADIR', paxCount: 0, wishMessage: 'Selamat Romeo & Juliet! Maaf banget belum bisa hadir langsung, tapi doa terbaik untuk kalian berdua!' },
    { guestName: 'Dewi Lestari', attendanceStatus: 'HADIR', paxCount: 2, wishMessage: 'Congratulation! Wishing you a lifetime of love and happiness together 💕' },
  ];

  for (const r of rsvps) {
    await prisma.rsvpAndWish.create({
      data: {
        invitationId: invitation1.id,
        guestName: r.guestName,
        attendanceStatus: r.attendanceStatus,
        paxCount: r.paxCount,
        wishMessage: r.wishMessage,
      }
    });
  }

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
