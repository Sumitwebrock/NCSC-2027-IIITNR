import { Request, Response } from 'express';
import { z } from 'zod';
import { getVapidPublicKey, saveSubscription, removeSubscription, sendToUsers } from '../services/push.service.js';

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) })
});

export async function getPublicKey(_req: Request, res: Response) {
  try {
    return res.json({ publicKey: await getVapidPublicKey() });
  } catch (e) {
    console.error('getPublicKey error:', e);
    return res.status(500).json({ error: 'Push notifications are not available' });
  }
}

export async function subscribe(req: Request, res: Response) {
  const parsed = subscriptionSchema.safeParse(req.body?.subscription);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid push subscription' });
  if (!parsed.data.endpoint.startsWith('https://')) return res.status(400).json({ error: 'Invalid push endpoint' });
  await saveSubscription(req.user!.id, parsed.data, String(req.headers['user-agent'] || '').slice(0, 300));
  return res.status(201).json({ ok: true });
}

export async function unsubscribe(req: Request, res: Response) {
  const endpoint = String(req.body?.endpoint || '');
  if (!endpoint) return res.status(400).json({ error: 'endpoint required' });
  await removeSubscription(endpoint, req.user!.id);
  return res.json({ ok: true });
}

export async function sendTest(req: Request, res: Response) {
  const result = await sendToUsers([req.user!.id], {
    title: 'Notifications are on ✅',
    body: 'You will get NCSC announcements and updates on this device.',
    tag: 'ncsc-test'
  });
  if (result.sent === 0) return res.status(404).json({ error: 'No active subscription on this account yet' });
  return res.json(result);
}
