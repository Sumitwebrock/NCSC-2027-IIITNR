import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import https from 'https';
import { execFileSync } from 'child_process';
import os from 'os';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '../src/server/config/prisma.js';
import { sendToUsers, sendToAudience } from '../src/server/services/push.service.js';

/** Stand-in for FCM / Apple push: records requests and answers with a chosen status. */
const PORT = 5096;
const received = [];
let server;

function fakeSubscription(urlPath) {
  const ecdh = crypto.createECDH('prime256v1'); // a real browser-style key pair
  ecdh.generateKeys();
  return {
    endpoint: `https://localhost:${PORT}${urlPath}`,
    p256dh: ecdh.getPublicKey().toString('base64url'),
    auth: crypto.randomBytes(16).toString('base64url')
  };
}

describe('Web Push delivery', () => {
  let studentId;
  const tag = `pd${Date.now().toString(36)}`;

  beforeAll(async () => {
    // web-push only speaks HTTPS: self-signed cert, trusted for this test process only.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ncsc-push-'));
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-nodes',
        '-subj',
        '/CN=localhost',
        '-days',
        '1',
        '-keyout',
        path.join(dir, 'k.pem'),
        '-out',
        path.join(dir, 'c.pem')
      ],
      { stdio: 'ignore' }
    );
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    server = https.createServer(
      { key: fs.readFileSync(path.join(dir, 'k.pem')), cert: fs.readFileSync(path.join(dir, 'c.pem')) },
      (req, res) => {
        let bytes = 0;
        req.on('data', (c) => (bytes += c.length));
        req.on('end', () => {
          received.push({ path: req.url || '', headers: req.headers, bytes });
          res.statusCode = req.url?.includes('gone') ? 410 : 201;
          res.end();
        });
      }
    );
    await new Promise((r) => server.listen(PORT, r));
    studentId = (await prisma.user.findUniqueOrThrow({ where: { username: 'NCSC-CG-0142' } })).id;
    await prisma.pushSubscription.createMany({
      data: [
        { userId: studentId, ...fakeSubscription(`/ok-${tag}`) },
        { userId: studentId, ...fakeSubscription(`/gone-${tag}`) }
      ]
    });
  });

  afterAll(async () => {
    await prisma.pushSubscription.deleteMany({ where: { endpoint: { contains: tag } } });
    server.close();
    delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  });

  it('sends an encrypted, VAPID-signed push and forgets devices that are gone', async () => {
    const result = await sendToUsers([studentId], { title: 'Hello', body: 'World', url: '/student/home' });
    expect(result).toEqual({ sent: 1, removed: 1 });

    const ok = received.find((r) => r.path === `/ok-${tag}`);
    expect(ok.headers['content-encoding']).toBe('aes128gcm');
    expect(String(ok.headers['authorization'])).toMatch(/^vapid t=.+, k=.+/);
    expect(ok.bytes).toBeGreaterThan(80);

    const left = await prisma.pushSubscription.findMany({ where: { endpoint: { contains: tag } } });
    expect(left.map((s) => s.endpoint)).toEqual([`https://localhost:${PORT}/ok-${tag}`]);
    expect(left[0].lastUsedAt).not.toBeNull();
  });

  it('state announcements reach that state only', async () => {
    received.length = 0;
    await sendToAudience('STATE:OD', { title: 'Odisha only', body: 'x' });
    expect(received.some((r) => r.path.includes(tag))).toBe(false); // CG student must not get it
    await sendToAudience('STATE:CG', { title: 'CG only', body: 'x' });
    expect(received.some((r) => r.path === `/ok-${tag}`)).toBe(true);
  });
});
