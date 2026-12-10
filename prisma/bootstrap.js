/**
 * Production bootstrap: idempotent, never deletes data.
 * Creates states, the permission matrix, default settings, scoring criteria,
 * and the first Super Admin account (only if no Super Admin exists yet).
 *
 *   SUPERADMIN_USERNAME=superadmin SUPERADMIN_PASSWORD='<strong>' npm run db:bootstrap
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { STATES_DATA, PERMISSIONS, ALL_ROLES, DEFAULT_SETTINGS, SCORING_CRITERIA } from './reference-data.js';

const prisma = new PrismaClient();

async function main() {
  for (const st of STATES_DATA) {
    await prisma.state.upsert({ where: { code: st.code }, update: {}, create: st });
  }

  for (const perm of PERMISSIONS) {
    for (const role of ALL_ROLES) {
      await prisma.rolePermission.upsert({
        where: { role_permissionKey: { role, permissionKey: perm.key } },
        update: {},
        create: { role, permissionKey: perm.key, allowed: perm.roles.includes(role) }
      });
    }
  }

  for (const setting of DEFAULT_SETTINGS) {
    await prisma.systemSetting.upsert({ where: { key: setting.key }, update: {}, create: setting });
  }

  if ((await prisma.scoringCriterion.count()) === 0) {
    for (const c of SCORING_CRITERIA) await prisma.scoringCriterion.create({ data: c });
  }

  const existingSuper = await prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } });
  if (existingSuper) {
    console.log(`✔ Super Admin already exists (${existingSuper.username}); not creating another.`);
  } else {
    const username = process.env.SUPERADMIN_USERNAME || 'superadmin';
    const password = process.env.SUPERADMIN_PASSWORD;
    if (!password || password.length < 12) {
      throw new Error('Set SUPERADMIN_PASSWORD (at least 12 characters) to create the first Super Admin.');
    }
    await prisma.user.create({
      data: {
        username,
        fullName: process.env.SUPERADMIN_NAME || 'Super Admin',
        email: process.env.SUPERADMIN_EMAIL || null,
        role: 'SUPER_ADMIN',
        passwordHash: await bcrypt.hash(password, 12),
        totpEnabled: true,
        mustChangePassword: true
      }
    });
    console.log(`✔ Created Super Admin "${username}". Next: npm run admin:totp -- ${username}`);
  }

  console.log('✔ Bootstrap complete.');
}

main()
  .catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
