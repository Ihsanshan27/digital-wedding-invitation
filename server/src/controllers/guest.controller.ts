import { Request, Response } from 'express';
import { prisma } from '../prisma';

export async function getGuests(req: Request, res: Response) {
  try {
    const { invitationId } = req.query;

    if (!invitationId) {
      return res.status(400).json({ error: 'invitationId is required' });
    }

    const guests = await prisma.guest.findMany({
      where: { invitationId: String(invitationId) },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(guests);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}

export async function createGuest(req: Request, res: Response) {
  try {
    const body = req.body;
    const { invitationId, guests } = body;

    if (!invitationId) {
      return res.status(400).json({ error: 'invitationId is required' });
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
      return res.status(201).json(created);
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
      return res.status(201).json(created);
    }
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}

export async function deleteGuest(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    if (!id) {
      return res.status(400).json({ error: 'Guest ID is required' });
    }

    await prisma.guest.delete({ where: { id } });
    return res.json({ message: 'Tamu berhasil dihapus.' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}

