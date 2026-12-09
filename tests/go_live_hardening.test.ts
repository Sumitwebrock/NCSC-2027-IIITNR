import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import express from 'express';
import http from 'http';
import { authenticator } from 'otplib';
import { prisma } from '../server/src/config/prisma';
import { ENV } from '../server/src/config/env';
import { authenticateToken } from '../server/src/middleware/auth.middleware';
import { loginLimiter } from '../server/src/middleware/security.middleware';
import { realtimeHub } from '../server/src/realtime/hub';
import * as authCtrl from '../server/src/controllers/auth.controller';

const PORT = 5098;
const BASE = `http://localhost:${PORT}`;
let server: http.Server;

function createApp() {
  const app = express();
  app.use(express.json());
  app.post('/api/auth/login', authCtrl.login);
  app.post('/api/auth/login-limited', loginLimiter, authCtrl.login);
  app.post('/api/realtime/ticket', authenticateToken, (req, res) => {
    res.json({ ticket: realtimeHub.issueStreamTicket(req.user!) });
  });
  app.get('/api/realtime/stream', (req, res) => realtimeHub.handleStream(req, res));
  return app;
}

async function login(username: string, totpToken?: string, path = '/api/auth/login') {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: 'ncsc@2026', totpToken })
  });
  return { status: res.status, body: await res.json() };
}

/** Opens an SSE stream and collects event names for `ms` milliseconds. */
function collectEvents(url: string, ms: number): Promise<{ status: number; events: string[] }> {
  return new Promise((resolve) => {
    const events: string[] = [];
    const req = http.get(url, (res) => {
      res.setEncoding('utf8');
      res.on('data', (chunk: string) => {
        for (const m of chunk.matchAll(/^event: (\w+)$/gm)) events.push(m[1]);
      });
      setTimeout(() => { req.destroy(); resolve({ status: res.statusCode || 0, events }); }, ms);
    });
  });
}

describe('Go-live hardening', () => {
  const originalDemo = ENV.DEMO_MODE;

  beforeAll(async () => {
    await new Promise<void>((r) => { server = createApp().listen(PORT, () => r()); });
  });

  afterAll(async () => {
    ENV.DEMO_MODE = originalDemo;
    await prisma.user.update({ where: { username: 'superadmin' }, data: { totpSecret: null, failedLoginAttempts: 0, lockedUntil: null } });
    realtimeHub.closeAll();
    server?.close();
  });

  it('rejects the old fixed TOTP 123456 when demo mode is off', async () => {
    ENV.DEMO_MODE = false;
    const res = await login('superadmin', '123456');
    expect(res.status).toBe(403);
    expect(res.body.accessToken).toBeUndefined();
  });

  it('rejects 123456 for an account with an enrolled authenticator, even in demo mode', async () => {
    ENV.DEMO_MODE = true;
    const secret = authenticator.generateSecret();
    await prisma.user.update({ where: { username: 'superadmin' }, data: { totpSecret: secret } });

    const bad = await login('superadmin', '123456' === authenticator.generate(secret) ? '000000' : '123456');
    expect(bad.status).toBe(401);

    const good = await login('superadmin', authenticator.generate(secret));
    expect(good.status).toBe(200);
    expect(good.body.accessToken).toBeTruthy();

    await prisma.user.update({ where: { username: 'superadmin' }, data: { totpSecret: null } });
  });

  it('refuses a realtime stream without a valid ticket (role in URL is ignored)', async () => {
    const res = await fetch(`${BASE}/api/realtime/stream?role=SUPER_ADMIN&userId=x`);
    expect(res.status).toBe(401);
    const forged = await fetch(`${BASE}/api/realtime/stream?ticket=not-a-jwt`);
    expect(forged.status).toBe(401);
  });

  it('refuses to issue a stream ticket without login', async () => {
    const res = await fetch(`${BASE}/api/realtime/ticket`, { method: 'POST' });
    expect(res.status).toBe(401);
  });

  it('sends operational events to staff but not to students', async () => {
    ENV.DEMO_MODE = true;
    const staff = await login('regdesk.02');
    const student = await login('NCSC-CG-0142');
    expect(staff.body.accessToken).toBeTruthy();
    expect(student.body.accessToken).toBeTruthy();

    const ticketFor = async (token: string) => {
      const r = await fetch(`${BASE}/api/realtime/ticket`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      return (await r.json()).ticket as string;
    };
    const staffTicket = await ticketFor(staff.body.accessToken);
    const studentTicket = await ticketFor(student.body.accessToken);

    const staffP = collectEvents(`${BASE}/api/realtime/stream?ticket=${staffTicket}`, 400);
    const studentP = collectEvents(`${BASE}/api/realtime/stream?ticket=${studentTicket}`, 400);
    await new Promise((r) => setTimeout(r, 150));
    realtimeHub.broadcast('CHECK_IN_EVENT', { fullName: 'Test', participantId: 'NCSC-XX-0000', state: 'XX' });

    const [staffRes, studentRes] = await Promise.all([staffP, studentP]);
    expect(staffRes.status).toBe(200);
    expect(studentRes.status).toBe(200);
    expect(staffRes.events).toContain('CHECK_IN_EVENT');
    expect(studentRes.events).not.toContain('CHECK_IN_EVENT');
  });

  it('rate-limits repeated logins for the same username', async () => {
    let last = 0;
    for (let i = 0; i < 22; i++) {
      last = (await login('nobody.ratelimit', undefined, '/api/auth/login-limited')).status;
    }
    expect(last).toBe(429);
  });
});
