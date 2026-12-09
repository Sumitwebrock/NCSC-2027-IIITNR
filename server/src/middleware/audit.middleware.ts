import { prisma } from '../config/prisma.js';

export async function logAuditEvent(params: {
  userId?: string | null;
  role: string;
  action: string;
  record: string;
  details?: Record<string, any> | string;
  ipAddress?: string;
}) {
  try {
    const detailsString = typeof params.details === 'string'
      ? params.details
      : JSON.stringify(params.details || {});

    await prisma.auditLog.create({
      data: {
        userId: params.userId || null,
        role: params.role,
        action: params.action,
        record: params.record,
        details: detailsString,
        ipAddress: params.ipAddress || '127.0.0.1'
      }
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
