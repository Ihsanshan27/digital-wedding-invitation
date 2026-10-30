import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { sanitizeError } from '../utils/error';

// Public GET by slug
export async function getInvitationBySlug(req: Request, res: Response) {
  try {
    const slug = req.params.slug as string;

    const invitation = await prisma.invitation.findUnique({
      where: { slug },
      include: {
        rsvps: {
          orderBy: { createdAt: 'desc' },
        },
        guests: true,
      },
    });

    if (!invitation) {
      return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    }

    // Increment page views count asynchronously
    prisma.invitation
      .update({
        where: { id: invitation.id },
        data: { viewsCount: { increment: 1 } },
      })
      .catch((err) => console.error('Failed to increment viewsCount:', err));

    return res.json({
      ...invitation,
      galleryImages: JSON.parse(invitation.galleryImages || '[]'),
      bankAccounts: JSON.parse(invitation.bankAccounts || '[]'),
      loveStory: JSON.parse(invitation.loveStory || '[]'),
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

// Protected GET list (Admin sees all, Client sees own)
export async function listInvitations(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { role, id: userId, email } = req.user;

    let invitations;
    if (role === 'admin') {
      invitations = await prisma.invitation.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          rsvps: true,
          guests: true,
        },
      });
    } else {
      invitations = await prisma.invitation.findMany({
        where: {
          OR: [{ userId: userId }, { user: { email: email } }],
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

    return res.json(parsed);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

// Protected CREATE
export async function createInvitation(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const body = req.body;
    const {
      slug,
      themeId,
      packageType,
      groomName,
      groomFullName,
      groomParents,
      groomInstagram,
      groomPhoto,
      brideName,
      brideFullName,
      brideParents,
      brideInstagram,
      bridePhoto,
      akadTitle,
      akadDate,
      akadTime,
      akadLocation,
      akadAddress,
      akadMapUrl,
      resepTitle,
      resepDate,
      resepTime,
      resepLocation,
      resepAddress,
      resepMapUrl,
      dressCode,
      streamingUrl,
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
      assignedUserId,
    } = body;

    if (!slug || !groomName || !brideName || !akadDate || !resepDate) {
      return res.status(400).json({ error: 'Field wajib tidak boleh kosong (slug, pengantin, akad, resepsi).' });
    }

    // Check slug uniqueness
    const existing = await prisma.invitation.findUnique({ where: { slug } });
    if (existing) {
      return res.status(400).json({ error: 'Slug URL sudah digunakan. Silakan pilih slug lain.' });
    }

    let ownerId = req.user.id;
    if (req.user.role === 'admin' && assignedUserId) {
      ownerId = assignedUserId;
    }

    const created = await prisma.invitation.create({
      data: {
        userId: ownerId,
        slug,
        themeId: themeId || 'elegant-gold',
        packageType: packageType || 'premium',
        groomName,
        groomFullName: groomFullName || groomName,
        groomParents: groomParents || '',
        groomInstagram,
        groomPhoto,
        brideName,
        brideFullName: brideFullName || brideName,
        brideParents: brideParents || '',
        brideInstagram,
        bridePhoto,
        akadTitle: akadTitle || 'Akad Nikah',
        akadDate: new Date(akadDate),
        akadTime: akadTime || '08:00 - Selesai',
        akadLocation: akadLocation || '',
        akadAddress: akadAddress || '',
        akadMapUrl,
        resepTitle: resepTitle || 'Resepsi Pernikahan',
        resepDate: new Date(resepDate),
        resepTime: resepTime || '11:00 - Selesai',
        resepLocation: resepLocation || '',
        resepAddress: resepAddress || '',
        resepMapUrl,
        dressCode,
        streamingUrl,
        musicUrl,
        coverImageUrl,
        videoUrl,
        heroTitle: heroTitle || 'The Wedding Of',
        greetingTitle: greetingTitle || 'Bismillahirrahmanirrahim',
        greetingText,
        closingText,
        quoteText,
        quoteSource,
        qrisImageUrl,
        giftRecipient,
        giftPhone,
        giftAddress,
        galleryImages: JSON.stringify(galleryImages || []),
        bankAccounts: JSON.stringify(bankAccounts || []),
        loveStory: JSON.stringify(loveStory || []),
      },
    });

    return res.status(201).json(created);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

// Protected UPDATE
export async function updateInvitation(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const slug = req.params.slug as string;
    const body = req.body;
    const { role, id: userId } = req.user;

    const existing = await prisma.invitation.findUnique({ where: { slug } });
    if (!existing) {
      return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    }

    if (role === 'client' && existing.userId && existing.userId !== userId) {
      return res.status(403).json({ error: 'Anda tidak memiliki hak untuk mengedit undangan milik klien lain.' });
    }

    const {
      id,
      createdAt,
      updatedAt,
      rsvps,
      guests,
      user,
      galleryImages,
      bankAccounts,
      loveStory,
      akadDate,
      resepDate,
      ...rest
    } = body;

    const updateData: Record<string, any> = { ...rest };

    if (!existing.userId && role === 'client') {
      updateData.userId = userId;
    }

    if (galleryImages !== undefined) updateData.galleryImages = JSON.stringify(galleryImages);
    if (bankAccounts !== undefined) updateData.bankAccounts = JSON.stringify(bankAccounts);
    if (loveStory !== undefined) updateData.loveStory = JSON.stringify(loveStory);
    if (akadDate) updateData.akadDate = new Date(akadDate);
    if (resepDate) updateData.resepDate = new Date(resepDate);

    const updated = await prisma.invitation.update({
      where: { slug },
      data: updateData,
    });

    return res.json({
      ...updated,
      galleryImages: JSON.parse(updated.galleryImages || '[]'),
      bankAccounts: JSON.parse(updated.bankAccounts || '[]'),
      loveStory: JSON.parse(updated.loveStory || '[]'),
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

// Protected DELETE
export async function deleteInvitation(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const slug = req.params.slug as string;
    const { role, id: userId } = req.user;

    const existing = await prisma.invitation.findUnique({ where: { slug } });
    if (!existing) {
      return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    }

    if (role === 'client' && existing.userId && existing.userId !== userId) {
      return res.status(403).json({ error: 'Akses ditolak.' });
    }

    await prisma.invitation.delete({ where: { slug } });
    return res.json({ message: 'Undangan berhasil dihapus.' });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

