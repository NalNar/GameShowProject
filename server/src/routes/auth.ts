import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();
const credentials = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(128) });
const tokenFor = (id: string) => jwt.sign({}, process.env.JWT_SECRET!, { subject: id, expiresIn: '7d' });
const setSession = (res: import('express').Response, token: string) => res.cookie('office_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', maxAge: 7 * 24 * 60 * 60 * 1000, path: '/' });

authRouter.post('/register', async (req, res, next) => {
  try {
    const body = credentials.extend({ displayName: z.string().trim().min(1).max(60) }).parse(req.body);
    const email = body.email.toLowerCase();
    if (await User.exists({ email })) return res.status(409).json({ error: 'An account with this email already exists.' });
    const user = await User.create({ email, displayName: body.displayName, passwordHash: await bcrypt.hash(body.password, 12) });
    setSession(res, tokenFor(String(user._id)));
    return res.status(201).json({ user: { id: String(user._id), email, displayName: user.displayName } });
  } catch (e) { next(e); }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const body = credentials.parse(req.body);
    const user = await User.findOne({ email: body.email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
    setSession(res, tokenFor(String(user._id)));
    return res.json({ user: { id: String(user._id), email: user.email, displayName: user.displayName } });
  } catch (e) { next(e); }
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('email displayName');
    if (!user) return res.status(401).json({ error: 'Account not found.' });
    return res.json({ user: { id: String(user._id), email: user.email, displayName: user.displayName } });
  } catch (e) { next(e); }
});

authRouter.post('/logout', (_req, res) => { res.clearCookie('office_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', path: '/' }); res.status(204).end(); });
