import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth.js';
import { gamesRouter } from './routes/games.js';

const app = express();
const port = Number(process.env.PORT || 4000);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
const allowedClientOrigins = [
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(','),
  ...(process.env.NODE_ENV === 'development' ? ['http://localhost:5173', 'http://127.0.0.1:5173'] : [])
]
  .map(origin => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
app.use(helmet());
app.use(cors({ origin: allowedClientOrigins, credentials: true }));
app.use(cookieParser());
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.header('origin');
    if (origin && !allowedClientOrigins.includes(origin.replace(/\/+$/, ''))) return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
});
app.use(express.json({ limit: '64kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }), authRouter);
app.use('/api/games', rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }), gamesRouter);
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'office-life-api' }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof Error && err.name === 'ZodError') return res.status(400).json({ error: 'Please check the submitted information.' });
  if (err instanceof Error && 'code' in err && (err as { code?: number }).code === 11000) return res.status(409).json({ error: 'That account already exists.' });
  if (err instanceof Error && err.name === 'VersionError') return res.status(409).json({ error: 'This save changed in another request. Reload the game and try again.' });
  if (err instanceof Error && 'code' in err && typeof (err as { code?: string }).code === 'string') return res.status(400).json({ error: err.message });
  console.error(err); return res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/office-life-simulator');
  console.log('Connected to MongoDB.');
} catch (error) {
  console.error('Could not connect to MongoDB. Start the local database with `npm run db:up`, or check MONGODB_URI in server/.env.');
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
app.listen(port, () => console.log(`Office Life API listening on :${port}`));
