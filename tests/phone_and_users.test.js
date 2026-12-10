import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import express from 'express';
import { prisma } from '../src/server/config/prisma.js';
import { ENV } from '../src/server/config/env.js';
import { authenticateToken } from '../src/server/middleware/auth.middleware.js';
import { requireRole } from '../src/server/middleware/rbac.middleware.js';
import * as authCtrl from '../src/server/controllers/auth.controller.js';
import * as pushCtrl from '../src/server/controllers/push.controller.js';
import * as usersCtrl from '../src/server/controllers/users.controller.js';
import * as regCtrl from '../src/server/controllers/registration.controller.js';
import * as ticketCtrl from '../src/server/controllers/ticket.controller.js';
import * as studentCtrl from '../src/server/controllers/student.controller.js';
import { getVapidPublicKey } from '../src/server/services/push.service.js';

const PORT = 5097;
const BASE = `http://localhost:${PORT}`;
let server;
const tag = `t${Date.now().toString(36)}`;

function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.post('/api/auth/login', authCtrl.login);
  app.get('/api/push/public-key', pushCtrl.getPublicKey);
  app.post('/api/push/subscribe', authenticateToken, pushCtrl.subscribe);
  app.post('/api/push/unsubscribe', authenticateToken, pushCtrl.unsubscribe);
  app.get('/api/admin/users', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.listUsers);
  app.post('/api/admin/users', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.createUser);
  app.post('/api/admin/users/bulk', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.bulkCreateUsers);
  app.patch('/api/admin/users/:id', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.updateUser);
  app.post(
    '/api/admin/users/:id/reset-password',
    authenticateToken,
    requireRole('ADMIN', 'SUPER_ADMIN'),
    usersCtrl.resetUserPassword
  );
  app.post(
    '/api/admin/students/import',
    authenticateToken,
    requireRole('MENTOR', 'ADMIN', 'SUPER_ADMIN'),
    usersCtrl.importStudents
  );
  app.post(
    '/api/registration/new',
    authenticateToken,
    requireRole('REG_DESK', 'SUPER_ADMIN'),
    regCtrl.registerNewStudent
  );
  app.post(
    '/api/registration/check-in',
    authenticateToken,
    requireRole('REG_DESK', 'SUPER_ADMIN'),
    regCtrl.checkInParticipant
  );
  app.post('/api/tickets', authenticateToken, ticketCtrl.createTicket);
  app.get('/api/students/me/id-card', authenticateToken, studentCtrl.getStudentIdCard);
  return app;
}

async function call(method, path, token, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null, raw: text };
}

async function loginAs(username, password = 'ncsc@2026') {
  const r = await call('POST', '/api/auth/login', undefined, { username, password, totpToken: '123456' });
  return r.body?.accessToken;
}

describe('Phone notifications & user management', () => {
  let admin, desk, mentor, student;

  beforeAll(async () => {
    ENV.DEMO_MODE = true;
    await new Promise((r) => {
      server = createApp().listen(PORT, () => r());
    });
    [admin, desk, mentor, student] = await Promise.all([
      loginAs('admin.02'),
      loginAs('regdesk.02'),
      loginAs('mentor.odisha'),
      loginAs('NCSC-CG-0142')
    ]);
  });

  afterAll(async () => {
    await prisma.pushSubscription.deleteMany({ where: { endpoint: { contains: tag } } });
    server?.close();
  });

  // ---------------- push
  it('serves a stable VAPID public key', async () => {
    const a = await call('GET', '/api/push/public-key');
    expect(a.status).toBe(200);
    expect(a.body.publicKey).toBe(await getVapidPublicKey());
    expect(a.body.publicKey.length).toBeGreaterThan(60);
  });

  it('stores and removes a device subscription for the signed-in user', async () => {
    const sub = {
      endpoint: `https://fcm.googleapis.com/fcm/send/${tag}`,
      keys: { p256dh: 'B'.repeat(87), auth: 'A'.repeat(22) }
    };
    expect((await call('POST', '/api/push/subscribe', undefined, { subscription: sub })).status).toBe(401);
    expect((await call('POST', '/api/push/subscribe', student, { subscription: sub })).status).toBe(201);
    expect(await prisma.pushSubscription.count({ where: { endpoint: sub.endpoint } })).toBe(1);
    expect(
      (await call('POST', '/api/push/subscribe', student, { subscription: { ...sub, endpoint: 'http://evil/x' } }))
        .status
    ).toBe(400);
    expect((await call('POST', '/api/push/unsubscribe', student, { endpoint: sub.endpoint })).status).toBe(200);
    expect(await prisma.pushSubscription.count({ where: { endpoint: sub.endpoint } })).toBe(0);
  });

  // ---------------- users
  it('admin creates a staff account with a random password, never returns hashes', async () => {
    const r = await call('POST', '/api/admin/users', admin, {
      fullName: 'Test Desk',
      username: `desk.${tag}`,
      role: 'REG_DESK'
    });
    expect(r.status).toBe(201);
    expect(r.body.initialPassword).toMatch(/^[a-z2-9]{4}-[a-z2-9]{4}$/);
    expect(r.raw).not.toMatch(/passwordHash|totpSecret/);
    const login = await call('POST', '/api/auth/login', undefined, {
      username: `desk.${tag}`,
      password: r.body.initialPassword
    });
    expect(login.status).toBe(200);
    expect(login.body.user.mustChangePassword).toBe(true);
  });

  it('admin (L1) cannot create another admin', async () => {
    const r = await call('POST', '/api/admin/users', admin, {
      fullName: 'Sneaky',
      username: `adm.${tag}`,
      role: 'ADMIN'
    });
    expect(r.status).toBe(403);
  });

  it('disabling a user blocks login and existing sessions', async () => {
    const created = await call('POST', '/api/admin/users', admin, {
      fullName: 'Temp Vol',
      username: `vol.${tag}`,
      role: 'VOLUNTEER'
    });
    const token = (
      await call('POST', '/api/auth/login', undefined, {
        username: `vol.${tag}`,
        password: created.body.initialPassword
      })
    ).body.accessToken;
    expect(
      (await call('PATCH', `/api/admin/users/${created.body.user.id}`, admin, { status: 'DISABLED' })).status
    ).toBe(200);
    expect((await call('POST', '/api/push/unsubscribe', token, { endpoint: 'x' })).status).toBe(403);
    expect(
      (
        await call('POST', '/api/auth/login', undefined, {
          username: `vol.${tag}`,
          password: created.body.initialPassword
        })
      ).status
    ).toBe(403);
    expect((await call('PATCH', `/api/admin/users/${created.body.user.id}`, admin, { status: 'ACTIVE' })).status).toBe(
      200
    );
  });

  it('bulk staff import reports created and failed rows', async () => {
    const r = await call('POST', '/api/admin/users/bulk', admin, {
      rows: [
        { fullName: 'Bulk One', username: `b1.${tag}`, role: 'JUDGE' },
        { fullName: 'Bulk Dup', username: `b1.${tag}`, role: 'JUDGE' },
        { fullName: 'Bad Role', username: `b3.${tag}`, role: 'SUPER_ADMIN' }
      ]
    });
    expect(r.status).toBe(201);
    expect(r.body.created).toHaveLength(1);
    expect(r.body.failed).toHaveLength(2);
  });

  it('paged user list returns a total', async () => {
    const r = await call('GET', '/api/admin/users?withTotal=1&pageSize=10&page=1', admin);
    expect(r.status).toBe(200);
    expect(r.body.total).toBeGreaterThan(10);
    expect(r.body.users).toHaveLength(10);
  });

  it('mentor can import only their own state, duplicates are skipped', async () => {
    const row = {
      fullName: `Import Kid ${tag}`,
      dateOfBirth: '2011-02-03',
      school: 'Test School',
      stateCode: 'OD',
      guardianPhone: '9000000001',
      projectTitle: 'Solar dryer'
    };
    const r = await call('POST', '/api/admin/students/import', mentor, {
      rows: [row, { ...row, stateCode: 'CG', fullName: 'Other State Kid' }, row]
    });
    expect(r.status).toBe(201);
    expect(r.body.created).toHaveLength(1);
    expect(r.body.created[0].participantId).toMatch(/^NCSC-OD-\d{4}$/);
    expect(r.body.skipped.map((s) => s.reason).join(' ')).toMatch(/only import OD/);
    expect(r.body.skipped.map((s) => s.reason).join(' ')).toMatch(/duplicate/i);
  });

  // ---------------- registration / login slip / concurrency
  it('parallel registrations for one state get distinct participant IDs', async () => {
    const st = await prisma.state.findUnique({ where: { code: 'CG' } });
    const regs = await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        call('POST', '/api/registration/new', desk, {
          fullName: `Parallel ${tag} ${i}`,
          school: `School ${i}`,
          stateId: st.id,
          guardianPhone: '9000000000',
          dateOfBirth: '2010-01-0' + (i + 1)
        })
      )
    );
    regs.forEach((r) => expect(r.status).toBe(201));
    const ids = regs.map((r) => r.body.participantId);
    expect(new Set(ids).size).toBe(6);
    expect(regs[0].raw).not.toMatch(/initialPassword|passwordHash/);
  });

  it('first check-in issues a working login slip exactly once', async () => {
    const st = await prisma.state.findUnique({ where: { code: 'CG' } });
    const reg = await call('POST', '/api/registration/new', desk, {
      fullName: `Slip ${tag}`,
      school: 'Slip School',
      stateId: st.id,
      guardianPhone: '9000000002'
    });
    const first = await call('POST', '/api/registration/check-in', desk, { participantId: reg.body.participantId });
    expect(first.body.loginSlip?.username).toBe(reg.body.participantId);
    const login = await call('POST', '/api/auth/login', undefined, {
      username: first.body.loginSlip.username,
      password: first.body.loginSlip.password
    });
    expect(login.status).toBe(200);
    const again = await call('POST', '/api/registration/check-in', desk, { participantId: reg.body.participantId });
    expect(again.body.alreadyCheckedIn).toBe(true);
    expect(again.body.loginSlip).toBeUndefined();
  });

  it('parallel tickets get distinct IDs', async () => {
    const res = await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        call('POST', '/api/tickets', student, {
          category: 'General assistance',
          subject: `Parallel ${tag} ${i}`,
          description: 'x'
        })
      )
    );
    res.forEach((r) => expect(r.status).toBe(201));
    expect(new Set(res.map((r) => r.body.id)).size).toBe(6);
  });

  it('student ID card does not leak the mentor password hash', async () => {
    const r = await call('GET', '/api/students/me/id-card', student);
    expect(r.status).toBe(200);
    expect(r.raw).not.toMatch(/passwordHash|totpSecret/);
  });
});

describe('Password change', () => {
  it('requires the current password and 8+ chars, then clears the forced-change flag', async () => {
    const app = express();
    app.use(express.json());
    app.post('/login', authCtrl.login);
    app.post('/change', authenticateToken, authCtrl.changePassword);
    const srv = await new Promise((r) => {
      const s = app.listen(5095, () => r(s));
    });
    const post = async (p, body, token) => {
      const res = await fetch(`http://localhost:5095${p}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body)
      });
      return { status: res.status, body: await res.json() };
    };
    const bcrypt = (await import('bcryptjs')).default;
    const uname = `pw.${Date.now().toString(36)}`;
    await prisma.user.create({
      data: {
        username: uname,
        fullName: 'Pw Test',
        role: 'HELPDESK',
        passwordHash: await bcrypt.hash('temp-pass-1', 10),
        mustChangePassword: true
      }
    });
    const token = (await post('/login', { username: uname, password: 'temp-pass-1' })).body.accessToken;

    expect((await post('/change', { newPassword: 'brand-new-pass' }, token)).status).toBe(400);
    expect((await post('/change', { currentPassword: 'wrong', newPassword: 'brand-new-pass' }, token)).status).toBe(
      400
    );
    expect((await post('/change', { currentPassword: 'temp-pass-1', newPassword: 'short' }, token)).status).toBe(400);
    expect(
      (await post('/change', { currentPassword: 'temp-pass-1', newPassword: 'brand-new-pass' }, token)).status
    ).toBe(200);

    const after = await post('/login', { username: uname, password: 'brand-new-pass' });
    expect(after.body.user.mustChangePassword).toBe(false);
    srv.close();
  });
});
