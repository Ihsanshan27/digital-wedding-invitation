import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { sanitizeError } from '../utils/error';

export async function getAnalytics(req: Request, res: Response) {
  try {
    const totalClients = await prisma.invitation.count();
    const activeInvitations = await prisma.invitation.count({
      where: { isActive: true },
    });
    const totalRsvps = await prisma.rsvpAndWish.count();

    const aggregateViews = await prisma.invitation.aggregate({
      _sum: {
        viewsCount: true,
      },
    });

    const totalViews = aggregateViews._sum.viewsCount || 0;

    return res.json({
      totalClients,
      activeInvitations,
      totalRsvps,
      totalViews,
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

