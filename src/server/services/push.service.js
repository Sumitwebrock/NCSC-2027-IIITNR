import webpush from 'web-push';
import { prisma } from '../config/prisma.js';

const SEND_CONCURRENCY = 25;
let vapidReady = null;

async function loadVapid() {
  let publicKey = process.env.VAPID_PUBLIC_KEY;
  let privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    const stored = await prisma.systemSetting.findUnique({ where: { key: 'vapid_keys' } });
    if (stored) {
      ({ publicKey, privateKey } = JSON.parse(stored.value));
    } else {
      const keys = webpush.generateVAPIDKeys();
      // upsert + re-read so two processes starting together agree on one key pair
      await prisma.systemSetting.upsert({
        where: { key: 'vapid_keys' },
        update: {},
        create: { key: 'vapid_keys', value: JSON.stringify(keys) }
      });
      const saved = await prisma.systemSetting.findUniqueOrThrow({ where: { key: 'vapid_keys' } });
      ({ publicKey, privateKey } = JSON.parse(saved.value));
    }
  }

  const subject = process.env.VAPID_SUBJECT || 'mailto:ncsc-support@iiitnr.edu.in';
  webpush.setVapidDetails(subject, publicKey, privateKey);
  return publicKey;
}

export function getVapidPublicKey() {
  if (!vapidReady) {
    vapidReady = loadVapid().catch((e) => {
      vapidReady = null;
      throw e;
    });
  }
  return vapidReady;
}

export async function saveSubscription(userId, sub, userAgent) {
  // An endpoint belongs to one browser; if another user signs in there, move it to them.
  return prisma.pushSubscription.upsert({
    where: { endpoint: sub.endpoint },
    update: { userId, p256dh: sub.keys.p256dh, auth: sub.keys.auth, userAgent },
    create: { userId, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, userAgent }
  });
}

export async function removeSubscription(endpoint, userId) {
  await prisma.pushSubscription.deleteMany({ where: { endpoint, ...(userId ? { userId } : {}) } });
}

async function deliver(subs, payload) {
  if (subs.length === 0) return { sent: 0, removed: 0 };
  await getVapidPublicKey();
  const body = JSON.stringify(payload);
  let sent = 0;
  const dead = [];
  const delivered = [];

  for (let i = 0; i < subs.length; i += SEND_CONCURRENCY) {
    const batch = subs.slice(i, i + SEND_CONCURRENCY);
    await Promise.all(
      batch.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, {
            TTL: 60 * 60 * 12,
            urgency: 'high'
          });
          sent++;
          delivered.push(s.id);
        } catch (err) {
          // 404/410: the browser unsubscribed or the app was removed. Forget it.
          if (err?.statusCode === 404 || err?.statusCode === 410) dead.push(s.id);
          else console.warn('[push] send failed', err?.statusCode || err?.message);
        }
      })
    );
  }

  if (dead.length) await prisma.pushSubscription.deleteMany({ where: { id: { in: dead } } });
  if (delivered.length) {
    await prisma.pushSubscription.updateMany({ where: { id: { in: delivered } }, data: { lastUsedAt: new Date() } });
  }
  return { sent, removed: dead.length };
}

const subSelect = { id: true, endpoint: true, p256dh: true, auth: true };

export async function sendToUsers(userIds, payload) {
  if (userIds.length === 0) return { sent: 0, removed: 0 };
  const subs = await prisma.pushSubscription.findMany({
    where: { userId: { in: userIds }, user: { status: { not: 'DISABLED' } } },
    select: subSelect
  });
  return deliver(subs, payload);
}

/**
 * Audience strings used by announcements:
 *   ALL, STUDENTS, MENTORS, JUDGES, STAFF, ROLE:<role>, STATE:<code> (students + mentor of that state)
 */
export async function sendToAudience(audience, payload) {
  const userWhere = { status: { not: 'DISABLED' } };
  if (audience === 'STUDENTS') userWhere.role = 'STUDENT';
  else if (audience === 'MENTORS') userWhere.role = 'MENTOR';
  else if (audience === 'JUDGES') userWhere.role = 'JUDGE';
  else if (audience === 'STAFF') userWhere.role = { not: 'STUDENT' };
  else if (audience.startsWith('ROLE:')) userWhere.role = audience.slice(5);
  else if (audience.startsWith('STATE:')) {
    const code = audience.slice(6);
    userWhere.OR = [
      { role: 'STUDENT', state: { code } },
      { role: 'MENTOR', mentorStates: { some: { code } } }
    ];
  }

  const subs = await prisma.pushSubscription.findMany({ where: { user: userWhere }, select: subSelect });
  return deliver(subs, payload);
}

/** Fire-and-forget helper: never let a push failure break the API request. */
export function notifyInBackground(task) {
  setImmediate(() => {
    task().catch((e) => console.warn('[push] background send failed:', e?.message || e));
  });
}
