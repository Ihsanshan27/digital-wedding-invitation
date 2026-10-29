import { Request, Response } from 'express';
import { prisma } from '../prisma';
import bcrypt from 'bcryptjs';

// GET /api/users — list all users (admin only)
export const listUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.profile.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/users — create new user (admin only)
export const createUser = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
  }

  const validRoles = ['admin', 'client'];
  const assignedRole = validRoles.includes(role) ? role : 'client';

  try {
    const existing = await prisma.profile.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email sudah terdaftar.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.profile.create({
      data: { name, email, password: hashedPassword, role: assignedRole },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    res.status(201).json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/users/:id/role — change user role (admin only)
export const updateUserRole = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { role } = req.body;

  const validRoles = ['admin', 'client'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({ error: 'Role tidak valid. Gunakan "admin" atau "client".' });
  }

  try {
    const user = await prisma.profile.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    res.json(user);
  } catch (err: any) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'User tidak ditemukan.' });
    }
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/users/:id — delete user (admin only)
export const deleteUser = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  // Prevent deleting yourself
  const requestingUser = (req as any).user;
  if (requestingUser?.id === id) {
    return res.status(400).json({ error: 'Tidak dapat menghapus akun Anda sendiri.' });
  }

  try {
    await prisma.profile.delete({ where: { id } });
    res.json({ message: 'User berhasil dihapus.' });
  } catch (err: any) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'User tidak ditemukan.' });
    }
    res.status(500).json({ error: err.message });
  }
};

