import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import type { NextFunction, Request, Response } from 'express';
import { authRouter } from './routes/auth.js';
import { gamesRouter } from './routes/games.js';
import { connectDatabase } from './database.js';

const app = express();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
}

app.set('trust proxy', 1);

const allowedClientOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedClientOrigins.length ? allowedClientOrigins : false, credentials: true }));
app.use(cookieParser());

// Game API responses must always come from MongoDB and must not be cached by
// browsers or intermediate caches (including the app's service worker).
app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  next();
});

// Same-origin browser requests are allowed automatically. Optional CLIENT_ORIGIN entries
// permit explicitly approved external clients without opening the API to every origin.
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.header('origin');
  if (!origin) return next();

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }

  const normalizedOrigin = origin.replace(/\/+$/, '');
  const forwardedHost = req.header('x-forwarded-host') || req.header('host') || '';
  const requestHost = forwardedHost.split(',')[0]!.trim().toLowerCase();
  const sameOrigin = originUrl.host.toLowerCase() === requestHost;

  if (!sameOrigin && !allowedClientOrigins.includes(normalizedOrigin)) {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
});

app.use(express.json({ limit: '64kb' }));

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/games', rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));

// Connect lazily and reuse the Mongoose connection across warm Vercel Function invocations.
app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
  connectDatabase().then(() => next()).catch((error: unknown) => {
    console.error('[database] request connection failed:', error instanceof Error ? error.message : 'Unknown database error');
    res.status(503).json({
      error: 'The game database is temporarily unavailable. Please retry shortly.',
      code: 'DATABASE_UNAVAILABLE'
    });
  });
});

app.use('/api/auth', authRouter);
app.use('/api/games', gamesRouter);

app.get('/health', (_req, res) => res.json({
  status: 'ok',
  service: 'office-life-api',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'not_connected'
}));

app.get('/health/db', (_req, res) => {
  connectDatabase()
    .then(() => res.json({ status: 'ok', database: 'connected' }))
    .catch((error: unknown) => {
      console.error('[database] health check failed:', error instanceof Error ? error.message : 'Unknown database error');
      res.status(503).json({ status: 'error', database: 'unavailable' });
    });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Error && err.name === 'ZodError') {
    return res.status(400).json({ error: 'Please check the submitted information.' });
  }
  if (err instanceof Error && 'code' in err && (err as { code?: number }).code === 11000) {
    return res.status(409).json({ error: 'That account already exists.' });
  }
  if (err instanceof Error && err.name === 'VersionError') {
    return res.status(409).json({ error: 'This save changed in another request. Reload the game and try again.' });
  }
  if (err instanceof Error && 'code' in err && typeof (err as { code?: string }).code === 'string') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

export default app;
