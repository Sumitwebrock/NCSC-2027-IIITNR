import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticator } from 'otplib';
import { prisma } from '../config/prisma.js';
import { ENV } from '../config/env.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';

export async function login(req: Request, res: Response) {
  try {
    const { username, password, totpToken } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { username: username.trim() },
      include: {
        state: true,
        studentProfile: {
          include: {
            project: true,
            state: true
          }
        }
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check account lockout
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      return res.status(423).json({
        error: `Account is temporarily locked due to multiple failed attempts. Please try again in ${minutesLeft} minute(s).`
      });
    }

    if (user.status === 'DISABLED') {
      return res.status(403).json({ error: 'This account has been disabled by the Administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      const updatedAttempts = user.failedLoginAttempts + 1;
      let lockUntil: Date | null = null;
      if (updatedAttempts >= 5) {
        lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: updatedAttempts,
          lockedUntil: lockUntil
        }
      });

      await logAuditEvent({
        userId: user.id,
        role: user.role,
        action: 'FAILED_LOGIN',
        record: `User: ${user.username}`,
        details: { attempts: updatedAttempts, locked: !!lockUntil },
        ipAddress: req.ip
      });

      return res.status(401).json({
        error: lockUntil
          ? 'Account locked for 15 minutes due to 5 failed attempts'
          : `Invalid credentials. Attempts left: ${5 - updatedAttempts}`
      });
    }

    // Two-step verification check for ADMIN and SUPER_ADMIN
    if ((user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') && user.totpEnabled) {
      if (!totpToken) {
        return res.status(200).json({
          requires2FA: true,
          userId: user.id,
          message: 'Two-factor TOTP authentication required'
        });
      }

      let isValidTotp = false;
      if (user.totpSecret) {
        isValidTotp = authenticator.verify({ token: String(totpToken), secret: user.totpSecret });
      } else if (ENV.DEMO_MODE) {
        // Demo only: accounts without an enrolled authenticator accept the fixed code.
        isValidTotp = String(totpToken) === '123456';
      } else {
        return res.status(403).json({
          error: 'Two-step login is not set up for this account. Ask the system operator to run `npm run admin:totp -- <username>`.'
        });
      }
      if (!isValidTotp) {
        await logAuditEvent({
          userId: user.id,
          role: user.role,
          action: 'FAILED_2FA',
          record: `User: ${user.username}`,
          details: {},
          ipAddress: req.ip
        });
        return res.status(401).json({ error: 'Invalid 2FA TOTP code' });
      }
    }

    // Reset failed login attempts & update last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLogin: new Date()
      }
    });

    const tokenPayload = {
      id: user.id,
      username: user.username,
      role: user.role,
      stateId: user.stateId
    };

    const accessToken = jwt.sign(tokenPayload, ENV.JWT_SECRET, { expiresIn: ENV.JWT_EXPIRES_IN as any });
    const refreshToken = jwt.sign(tokenPayload, ENV.JWT_REFRESH_SECRET, { expiresIn: ENV.JWT_REFRESH_EXPIRES_IN as any });

    // Fetch user permissions
    const permissions = await prisma.rolePermission.findMany({
      where: { role: user.role, allowed: true }
    });

    await logAuditEvent({
      userId: user.id,
      role: user.role,
      action: 'USER_LOGIN',
      record: `User: ${user.username}`,
      details: { role: user.role },
      ipAddress: req.ip
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        phone: user.phone,
        stateId: user.stateId,
        state: user.state,
        mustChangePassword: user.mustChangePassword,
        studentProfile: user.studentProfile,
        permissions: permissions.map(p => p.permissionKey)
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error during login' });
  }
}

export async function refreshToken(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token required' });
    }

    const payload = jwt.verify(refreshToken, ENV.JWT_REFRESH_SECRET) as any;
    const user = await prisma.user.findUnique({
      where: { id: payload.id }
    });

    if (!user || user.status === 'DISABLED') {
      return res.status(403).json({ error: 'Invalid refresh token or user disabled' });
    }

    const newAccessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role, stateId: user.stateId },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN as any }
    );

    return res.status(200).json({ accessToken: newAccessToken });
  } catch (err) {
    return res.status(403).json({ error: 'Expired or invalid refresh token' });
  }
}

export async function changePassword(req: Request, res: Response) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Always require the current (or temporary) password, so a stolen session cannot take over the account.
    if (!currentPassword || !(await bcrypt.compare(String(currentPassword), user.passwordHash))) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }
    if (await bcrypt.compare(String(newPassword), user.passwordHash)) {
      return res.status(400).json({ error: 'Choose a password different from the current one' });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newPasswordHash,
        mustChangePassword: false
      }
    });

    await logAuditEvent({
      userId: user.id,
      role: user.role,
      action: 'PASSWORD_CHANGED',
      record: `User: ${user.username}`,
      details: { forcedChangeResolved: true },
      ipAddress: req.ip
    });

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    return res.status(500).json({ error: 'Failed to update password' });
  }
}

export async function getMe(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        state: true,
        studentProfile: {
          include: {
            project: {
              include: {
                attachments: true,
                panel: true,
                result: true
              }
            },
            state: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const permissions = await prisma.rolePermission.findMany({
      where: { role: user.role, allowed: true }
    });

    return res.status(200).json({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      email: user.email,
      phone: user.phone,
      stateId: user.stateId,
      state: user.state,
      mustChangePassword: user.mustChangePassword,
      studentProfile: user.studentProfile,
      permissions: permissions.map(p => p.permissionKey)
    });
  } catch (error) {
    console.error('GetMe error:', error);
    return res.status(500).json({ error: 'Failed to fetch user session' });
  }
}
