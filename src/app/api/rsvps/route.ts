import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const invitationId = searchParams.get('invitationId');
    const slug = searchParams.get('slug');

    let targetId = invitationId;

    if (!targetId && slug) {
      const inv = await prisma.invitation.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (inv) targetId = inv.id;
    }

    if (!targetId) {
      return NextResponse.json({ error: 'invitationId or slug is required' }, { status: 400 });
    }

    const rsvps = await prisma.rsvpAndWish.findMany({
      where: { invitationId: targetId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(rsvps);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { invitationId, guestName, attendanceStatus, paxCount, wishMessage } = body;

    if (!invitationId || !guestName || !wishMessage) {
      return NextResponse.json({ error: 'Nama, pesan ucapan, dan ID undangan wajib diisi.' }, { status: 400 });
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

    return NextResponse.json(rsvp);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
