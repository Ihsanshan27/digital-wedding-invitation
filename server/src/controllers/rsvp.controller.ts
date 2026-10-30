import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { sanitizeError } from '../utils/error';

export async function getRsvps(req: Request, res: Response) {
  try {
    const { invitationId, slug } = req.query;

    let targetId = invitationId as string;

    if (!targetId && slug) {
      const inv = await prisma.invitation.findUnique({
        where: { slug: String(slug) },
        select: { id: true },
      });
      if (inv) targetId = inv.id;
    }

    if (!targetId) {
      return res.status(400).json({ error: 'invitationId or slug is required' });
    }

    const rsvps = await prisma.rsvpAndWish.findMany({
      where: { invitationId: targetId },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(rsvps);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

export async function createRsvp(req: Request, res: Response) {
  try {
    const { invitationId, guestName, attendanceStatus, paxCount, wishMessage } = req.body;

    if (!invitationId || !guestName || !wishMessage) {
      return res.status(400).json({ error: 'Nama, pesan ucapan, dan ID undangan wajib diisi.' });
    }

    const rsvp = await prisma.rsvpAndWish.create({
      data: {
        invitationId,
        guestName,
        attendanceStatus: attendanceStatus || 'HADIR',
        paxCount: paxCount ? parseInt(paxCount, 10) : 1,
        wishMessage,
      },
    });

    return res.status(201).json(rsvp);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

