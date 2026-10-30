import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma';
import { signJwtToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { sanitizeError } from '../utils/error';

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }

    const user = await prisma.profile.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return res.status(401).json({ error: 'Email tidak terdaftar.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Password salah. Silakan coba lagi.' });
    }

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'admin' | 'client',
    };

    const token = signJwtToken(payload);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      message: 'Login berhasil.',
      token,
      user: payload,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

export async function logout(req: Request, res: Response) {
  res.clearCookie('token');
  return res.json({ message: 'Logout berhasil.' });
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Tidak ada sesi aktif.' });
    }

    const user = await prisma.profile.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }

    return res.json(user);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

