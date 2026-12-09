import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (allowedRoles.includes(req.user.role) || req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    return res.status(403).json({
      error: `Access denied. Role '${req.user.role}' lacks authorization for this endpoint.`
    });
  };
}

export function requirePermission(permissionKey: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    try {
      const permission = await prisma.rolePermission.findUnique({
        where: {
          role_permissionKey: {
            role: req.user.role,
            permissionKey
          }
        }
      });

      if (permission && permission.allowed) {
        return next();
      }

      return res.status(403).json({
        error: `Permission '${permissionKey}' is not granted to role '${req.user.role}'.`
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to verify RBAC permission' });
    }
  };
}
