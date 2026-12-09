import { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { ENV } from '../config/env.js';

/**
 * NOTE on rate-limit keys: during the event most students share one campus
 * Wi-Fi public IP (NAT). Limits keyed only by IP would lock out everyone at
 * once, so authenticated traffic is keyed per user and login per IP+username.
 */

const allowedOrigins = ENV.CLIENT_URL.split(',').map(o => o.trim()).filter(Boolean);

export const corsMiddleware = cors({
  origin(origin, callback) {
    // Same-origin requests and non-browser clients send no Origin header.
    if (!origin) return callback(null, true);
    if (!ENV.IS_PROD) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: false
});

export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.removeHeader('X-Powered-By');
  next();
}

function userIdFromToken(req: Request): string | null {
  const header = req.headers['authorization'];
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, ENV.JWT_SECRET) as any;
    return payload?.id ? String(payload.id) : null;
  } catch {
    return null;
  }
}

const ipKey = (req: Request) => req.ip || 'unknown';

/** Login: brute-force protection per IP+username (account lockout also applies). */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => `${ipKey(req)}|${String(req.body?.username || '').trim().toLowerCase()}`,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' }
});

/** Whole-IP ceiling for login, generous enough for a shared campus IP. */
export const loginIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 1000, // ~1000 students may log in at once from one campus IP
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: ipKey,
  message: { error: 'Too many login requests from this network. Please retry in a minute.' }
});

/** General API: per user when signed in, per IP (generous) otherwise. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: (req) => (userIdFromToken(req) ? 300 : 2000),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const uid = userIdFromToken(req);
    return uid ? `u:${uid}` : `ip:${ipKey(req)}`;
  },
  skip: (req) => req.path === '/health' || req.path === '/realtime/stream',
  message: { error: 'Too many requests. Please slow down.' }
});
