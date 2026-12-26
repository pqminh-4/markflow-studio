import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { store } from '../config/store';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, env.jwtSecret, { expiresIn: '7d' });
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7);
    try {
      const decoded = jwt.verify(token, env.jwtSecret) as AuthUser;
      req.user = decoded;
    } catch {
      // Proceed anonymously if token expired
    }
  }
  next();
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Thiếu Bearer Token xác thực.' });
    return;
  }
  try {
    const decoded = jwt.verify(header.slice(7), env.jwtSecret) as AuthUser;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
}

export async function requireApiKey(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const key = (req.headers['x-api-key'] as string) || (req.query.apiKey as string);
  if (!key) {
    res.status(401).json({ error: 'Thiếu header x-api-key cho tích hợp n8n.' });
    return;
  }
  const user = await store.findUserByApiKey(key);
  if (!user) {
    res.status(403).json({ error: 'API Key không hợp lệ.' });
    return;
  }
  req.user = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
  next();
}
