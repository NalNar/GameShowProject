import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';

declare global { namespace Express { interface Request { userId?: string; guestId?: string } } }

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('authorization');
  const token = req.cookies?.office_session || (header?.startsWith('Bearer ') ? header.slice(7) : undefined);
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    if (typeof payload.sub !== 'string') throw new Error('Invalid token subject');
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}

export function attachGameIdentity(req: Request, res: Response, next: NextFunction) {
  const session = req.cookies?.office_session;
  if (session) {
    try {
      const payload = jwt.verify(session, process.env.JWT_SECRET!) as jwt.JwtPayload;
      if (typeof payload.sub === 'string') {
        req.userId = payload.sub;
        return next();
      }
    } catch {
      // An expired account session should fall back to a guest session.
    }
  }

  const guestSession = req.cookies?.office_guest;
  if (guestSession) {
    try {
      const payload = jwt.verify(guestSession, process.env.JWT_SECRET!, { issuer: 'office-life-guest' }) as jwt.JwtPayload;
      if (typeof payload.sub === 'string') {
        req.guestId = payload.sub;
        return next();
      }
    } catch {
      // Issue a fresh guest session below.
    }
  }

  const guestId = randomUUID();
  const token = jwt.sign({}, process.env.JWT_SECRET!, {
    subject: guestId,
    issuer: 'office-life-guest',
    expiresIn: '365d'
  });
  res.cookie('office_guest', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 365 * 24 * 60 * 60 * 1000,
    path: '/'
  });
  req.guestId = guestId;
  next();
}
