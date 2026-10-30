import { Request, Response, NextFunction } from 'express';

const isDev = process.env.NODE_ENV === 'development';

// Simple in-memory rate limiter (requests per window per IP)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 menit
const RATE_LIMIT_MAX = isDev ? 300 : 60; // 60 req/menit di production

export function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.connection?.remoteAddress || 'unknown';
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Terlalu banyak permintaan. Silakan coba lagi nanti.' });
  }

  record.count += 1;
  next();
}
