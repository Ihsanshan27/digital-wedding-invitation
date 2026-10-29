import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;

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
      return NextResponse.json({ error: 'Undangan tidak ditemukan' }, { status: 404 });
    }

    // Increment page views count
    await prisma.invitation.update({
      where: { id: invitation.id },
      data: { viewsCount: { increment: 1 } },
    });

    return NextResponse.json({
      ...invitation,
      galleryImages: JSON.parse(invitation.galleryImages || '[]'),
      bankAccounts: JSON.parse(invitation.bankAccounts || '[]'),
      loveStory: JSON.parse(invitation.loveStory || '[]'),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Anda harus login terlebih dahulu.' }, { status: 401 });
    }

    const role = (session.user as any).role;
    const userId = (session.user as any).id;
    const slug = params.slug;
    const body = await req.json();

    const existing = await prisma.invitation.findUnique({ where: { slug } });

    if (!existing) {
      return NextResponse.json({ error: 'Undangan tidak ditemukan' }, { status: 404 });
    }

    // Check tenant permission: Client can ONLY update their own invitation
    if (role === 'client' && existing.userId && existing.userId !== userId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki hak untuk mengedit undangan milik klien lain.' },
        { status: 403 }
      );
    }

    // Strip out read-only and relation fields that Prisma does not accept in update data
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

    // Auto assign userId if unassigned
    if (!existing.userId && role === 'client') {
      updateData.userId = userId;
    }

    // Serialize JSON array fields
    if (galleryImages !== undefined) updateData.galleryImages = JSON.stringify(galleryImages);
    if (bankAccounts !== undefined) updateData.bankAccounts = JSON.stringify(bankAccounts);
    if (loveStory !== undefined) updateData.loveStory = JSON.stringify(loveStory);

    // Parse date strings to Date objects
    if (akadDate) updateData.akadDate = new Date(akadDate);
    if (resepDate) updateData.resepDate = new Date(resepDate);

    const updated = await prisma.invitation.update({
      where: { slug },
      data: updateData,
    });

    return NextResponse.json({
      ...updated,
      galleryImages: JSON.parse(updated.galleryImages || '[]'),
      bankAccounts: JSON.parse(updated.bankAccounts || '[]'),
      loveStory: JSON.parse(updated.loveStory || '[]'),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Anda harus login terlebih dahulu.' }, { status: 401 });
    }

    const role = (session.user as any).role;
    const userId = (session.user as any).id;
    const slug = params.slug;

    const existing = await prisma.invitation.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: 'Undangan tidak ditemukan' }, { status: 404 });
    }

    // Check tenant permission: Client can ONLY delete their own invitation
    if (role === 'client' && existing.userId && existing.userId !== userId) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki hak untuk menghapus undangan milik klien lain.' },
        { status: 403 }
      );
    }

    await prisma.invitation.delete({ where: { slug } });

    return NextResponse.json({ message: 'Undangan berhasil dihapus' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
