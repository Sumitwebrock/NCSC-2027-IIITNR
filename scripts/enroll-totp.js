/**
 * Enrol (or re-enrol) an authenticator app for an Admin / Super Admin.
 *   npm run admin:totp -- <username>
 * Prints an otpauth:// link and a terminal QR to scan with Google Authenticator,
 * Microsoft Authenticator, etc. Run this on the server; do not paste the secret anywhere.
 */
import { PrismaClient } from '@prisma/client';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';

const prisma = new PrismaClient();

async function main() {
  const username = process.argv[2];
  if (!username) throw new Error('Usage: npm run admin:totp -- <username>');

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) throw new Error(`No user named "${username}".`);
  if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) throw new Error('Two-step login is only for ADMIN / SUPER_ADMIN.');

  const secret = authenticator.generateSecret();
  await prisma.user.update({ where: { id: user.id }, data: { totpSecret: secret, totpEnabled: true } });
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      role: user.role,
      action: 'TOTP_ENROLLED',
      record: `User: ${username}`,
      details: '{"via":"cli"}'
    }
  });

  const uri = authenticator.keyuri(username, 'NCSC Platform', secret);
  console.log(await QRCode.toString(uri, { type: 'terminal', small: true }));
  console.log(`Scan the QR above, or add manually with key: ${secret}`);
  console.log(`✔ Two-step login enabled for ${username}. Any previous authenticator for this account no longer works.`);
}

main()
  .catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
