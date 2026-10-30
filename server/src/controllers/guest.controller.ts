import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { sanitizeError } from '../utils/error';

export async function getGuests(req: Request, res: Response) {
  try {
    const { invitationId } = req.query;

    if (!invitationId) {
      return res.status(400).json({ error: 'invitationId is required' });
    }

    const guests: any = await prisma.$queryRawUnsafe(
      `SELECT * FROM "Guest" WHERE "invitationId" = $1 ORDER BY "createdAt" DESC`,
      String(invitationId)
    );

    return res.json(guests);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

export async function createGuest(req: Request, res: Response) {
  try {
    const body = req.body;
    const { invitationId, guests } = body;

    if (!invitationId) {
      return res.status(400).json({ error: 'invitationId is required' });
    }

    const generateCode = () => 'QR-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    if (Array.isArray(guests)) {
      const created = await Promise.all(
        guests.map(async (g: any) => {
          const id = (await import('crypto')).randomUUID();
          const slugToken = g.slugToken || generateCode();
          const pax = g.paxAllocated ? parseInt(g.paxAllocated) : 1;
          await prisma.$executeRawUnsafe(
            `INSERT INTO "Guest" ("id", "invitationId", "name", "phoneNumber", "greeting", "slugToken", "paxAllocated", "hasAttended", "createdAt")
             VALUES ($1, $2, $3, $4, $5, $6, $7, false, CURRENT_TIMESTAMP)`,
            id,
            invitationId,
            g.name,
            g.phoneNumber || '',
            g.greeting || '',
            slugToken,
            pax
          );
          return { id, invitationId, name: g.name, slugToken, paxAllocated: pax, hasAttended: false };
        })
      );
      return res.status(201).json(created);
    } else {
      const { name, phoneNumber, greeting, paxAllocated } = body;
      const id = (await import('crypto')).randomUUID();
      const slugToken = generateCode();
      const pax = paxAllocated ? parseInt(paxAllocated) : 1;
      await prisma.$executeRawUnsafe(
        `INSERT INTO "Guest" ("id", "invitationId", "name", "phoneNumber", "greeting", "slugToken", "paxAllocated", "hasAttended", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, false, CURRENT_TIMESTAMP)`,
        id,
        invitationId,
        name,
        phoneNumber || '',
        greeting || '',
        slugToken,
        pax
      );
      return res.status(201).json({ id, invitationId, name, slugToken, paxAllocated: pax, hasAttended: false });
    }
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

export async function deleteGuest(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    if (!id) {
      return res.status(400).json({ error: 'Guest ID is required' });
    }

    await prisma.$executeRawUnsafe(`DELETE FROM "Guest" WHERE "id" = $1`, id);
    return res.json({ message: 'Tamu berhasil dihapus.' });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

/**
 * GET /api/guests/check-in-data/:slug
 * Ambil data ringkasan kehadiran & daftar tamu untuk meja penerima tamu
 */
export async function getCheckInData(req: Request, res: Response) {
  try {
    const slug = req.params.slug as string;
    const invitation = await prisma.invitation.findUnique({
      where: { slug },
    });

    if (!invitation) {
      return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    }

    const guests: any = await prisma.$queryRawUnsafe(
      `SELECT * FROM "Guest" WHERE "invitationId" = $1 ORDER BY "createdAt" DESC`,
      invitation.id
    );

    const totalGuests = guests.length;
    const attendedGuests = guests.filter((g: any) => g.hasAttended);
    const totalPaxAttended = attendedGuests.reduce((acc: number, curr: any) => acc + (curr.paxAllocated || 1), 0);

    return res.json({
      invitation: {
        id: invitation.id,
        slug: invitation.slug,
        groomName: invitation.groomName,
        brideName: invitation.brideName,
        akadDate: invitation.akadDate,
        resepDate: invitation.resepDate,
      },
      stats: {
        totalGuests,
        attendedCount: attendedGuests.length,
        unattendedCount: totalGuests - attendedGuests.length,
        totalPaxAttended,
      },
      guests,
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

/**
 * POST /api/guests/verify-qr
 * Verifikasi & Check-in tamu via QR Code token
 */
export async function checkInGuest(req: Request, res: Response) {
  try {
    const { slug, code } = req.body;

    if (!slug || !code) {
      return res.status(400).json({ error: 'Slug dan kode QR wajib disertakan.' });
    }

    const invitation = await prisma.invitation.findUnique({
      where: { slug },
    });

    if (!invitation) {
      return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    }

    // Cari tamu berdasarkan slugToken atau id secara native SQL
    const found: any = await prisma.$queryRawUnsafe(
      `SELECT * FROM "Guest" WHERE "invitationId" = $1 AND ("slugToken" ILIKE $2 OR "id" = $3) LIMIT 1`,
      invitation.id,
      code.trim(),
      code.trim()
    );

    if (!found || found.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kode QR tidak dikenali atau bukan untuk acara pernikahan ini.',
      });
    }

    const guest = found[0];

    if (guest.hasAttended) {
      return res.status(200).json({
        success: false,
        alreadyAttended: true,
        guest,
        message: `Tamu "${guest.name}" sudah pernah melakukan check-in pada ${
          guest.attendedAt ? new Date(guest.attendedAt).toLocaleTimeString('id-ID') : 'sebelumnya'
        }.`,
      });
    }

    // Update status kehadiran langsung via native SQL
    await prisma.$executeRawUnsafe(
      `UPDATE "Guest" SET "hasAttended" = true, "attendedAt" = CURRENT_TIMESTAMP WHERE "id" = $1`,
      guest.id
    );

    const updatedGuest = {
      ...guest,
      hasAttended: true,
      attendedAt: new Date(),
    };

    return res.status(200).json({
      success: true,
      alreadyAttended: false,
      guest: updatedGuest,
      message: `Selamat Datang, ${updatedGuest.name}! (${updatedGuest.paxAllocated || 1} Pax)`,
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

/**
 * PUT /api/guests/:id/toggle-attendance
 * Manual toggle status kehadiran tamu oleh operator
 */
export async function toggleGuestAttendance(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const found: any = await prisma.$queryRawUnsafe(`SELECT * FROM "Guest" WHERE "id" = $1 LIMIT 1`, id);

    if (!found || found.length === 0) {
      return res.status(404).json({ error: 'Tamu tidak ditemukan.' });
    }

    const guest = found[0];
    const nextStatus = !guest.hasAttended;

    if (nextStatus) {
      await prisma.$executeRawUnsafe(
        `UPDATE "Guest" SET "hasAttended" = true, "attendedAt" = CURRENT_TIMESTAMP WHERE "id" = $1`,
        id
      );
    } else {
      await prisma.$executeRawUnsafe(
        `UPDATE "Guest" SET "hasAttended" = false, "attendedAt" = NULL WHERE "id" = $1`,
        id
      );
    }

    return res.json({
      ...guest,
      hasAttended: nextStatus,
      attendedAt: nextStatus ? new Date() : null,
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}
