import crypto from 'crypto';
import QRCode from 'qrcode';
import { prisma } from '../config/prisma.js';

/**
 * Next participant ID for a state, e.g. NCSC-CG-0143 (highest existing number + 1).
 * `bump` skips ahead when a concurrent registration already took the number.
 */
export async function generateParticipantId(stateCode: string, bump = 0, db: any = prisma): Promise<string> {
  const code = stateCode.toUpperCase();
  const prefix = `NCSC-${code}-`;
  const last = await db.student.findFirst({
    where: { participantId: { startsWith: prefix } },
    orderBy: { participantId: 'desc' },
    select: { participantId: true }
  });
  const lastSeq = last ? parseInt(last.participantId.slice(prefix.length), 10) || 0 : 0;
  return `${prefix}${String(lastSeq + 1 + bump).padStart(4, '0')}`;
}

/**
 * Runs `create` inside a transaction with a fresh participant ID, retrying with the
 * next number if two desks register a student of the same state at the same moment.
 */
export async function withNewParticipantId<T>(
  stateCode: string,
  create: (participantId: string, tx: any) => Promise<T>
): Promise<T> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const participantId = await generateParticipantId(stateCode, attempt);
    try {
      return await prisma.$transaction((tx) => create(participantId, tx));
    } catch (e: any) {
      if (e?.code !== 'P2002') throw e;
    }
  }
  throw new Error('Could not allocate a participant ID, please retry');
}

/** Human-friendly random password, no look-alike characters (0/O, 1/l/I). */
export function generateLoginPassword(length = 8): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) out += alphabet[bytes[i] % alphabet.length];
  return `${out.slice(0, 4)}-${out.slice(4)}`;
}

export async function generateQRCodeDataUrl(payload: string): Promise<string> {
  return await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 280,
    color: {
      dark: '#14284B',
      light: '#FFFFFF'
    }
  });
}
