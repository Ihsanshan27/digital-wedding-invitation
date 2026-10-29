import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'nikahlink-super-secret-jwt-key-2026-production';

export interface TokenPayload {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'client';
}

export function signJwtToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyJwtToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
}

