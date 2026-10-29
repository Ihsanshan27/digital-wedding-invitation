import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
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

    return NextResponse.json({
      totalClients,
      activeInvitations,
      totalRsvps,
      totalViews,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
