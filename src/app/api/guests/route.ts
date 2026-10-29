import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const invitationId = searchParams.get('invitationId');

    if (!invitationId) {
      return NextResponse.json({ error: 'invitationId is required' }, { status: 400 });
    }

    const guests = await prisma.guest.findMany({
      where: { invitationId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(guests);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { invitationId, guests } = body; // Can pass single guest object or array of guests

    if (!invitationId) {
      return NextResponse.json({ error: 'invitationId is required' }, { status: 400 });
    }

    if (Array.isArray(guests)) {
      const created = await Promise.all(
        guests.map((g: any) =>
          prisma.guest.create({
            data: {
              invitationId,
              name: g.name,
              phoneNumber: g.phoneNumber || '',
              greeting: g.greeting || '',
              slugToken: g.name.toLowerCase().replace(/\s+/g, '-'),
            },
          })
        )
      );
      return NextResponse.json(created);
    } else {
      const { name, phoneNumber, greeting } = body;
      const created = await prisma.guest.create({
        data: {
          invitationId,
          name,
          phoneNumber: phoneNumber || '',
          greeting: greeting || '',
          slugToken: name.toLowerCase().replace(/\s+/g, '-'),
        },
      });
      return NextResponse.json(created);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const guestId = searchParams.get('id');
    const invitationId = searchParams.get('invitationId');

    if (guestId) {
      await prisma.guest.delete({
        where: { id: guestId },
      });
      return NextResponse.json({ success: true, message: 'Tamu berhasil dihapus' });
    }

    if (invitationId) {
      await prisma.guest.deleteMany({
        where: { invitationId },
      });
      return NextResponse.json({ success: true, message: 'Semua tamu berhasil dihapus' });
    }

    return NextResponse.json({ error: 'id or invitationId is required' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
