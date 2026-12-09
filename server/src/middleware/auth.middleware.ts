import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { prisma } from '../config/prisma.js';

export interface AuthUser {
  id: string;
  username: string;
  role: string;
  stateId?: string | null;
  fullName: string;
  mustChangePassword?: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const payload = jwt.verify(token, ENV.JWT_SECRET) as any;
    
    // Check if user still exists and is ACTIVE
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        username: true,
        role: true,
        status: true,
        stateId: true,
        fullName: true,
        mustChangePassword: true,
        lockedUntil: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'User account not found' });
    }

    if (user.status === 'DISABLED') {
      return res.status(403).json({ error: 'User account is disabled. Contact Admin.' });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return res.status(403).json({ error: 'Account temporarily locked due to failed attempts' });
    }

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      stateId: user.stateId,
      fullName: user.fullName,
      mustChangePassword: user.mustChangePassword
    };

    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired access token' });
  }
}
