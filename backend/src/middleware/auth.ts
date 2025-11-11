import { Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import { verifyAccessToken } from '../lib/jwt';

export type AuthedRequest = Request & { user?: { sub: string; role: 'STUDENT' | 'ADMIN' } };

export function withCookies() {
  return cookieParser();
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const bearer = req.headers.authorization;
  const tokenFromHeader = bearer?.startsWith('Bearer ') ? bearer.slice(7) : undefined;
  const token = tokenFromHeader || req.cookies?.accessToken;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = verifyAccessToken(token);
    req.user = { sub: payload.sub, role: payload.role };
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function requireRole(role: 'ADMIN' | 'STUDENT') {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
    return next();
  };
}
