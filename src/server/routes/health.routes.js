import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { ENV } from '../config/env.js';
import { realtimeHub } from '../realtime/hub.js';

// /api/health — also checks the database is reachable
const r = Router();
r.get('/', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'HEALTHY',
      institute: ENV.HOST_INSTITUTE,
      event: ENV.EVENT_NAME,
      realtimeClients: realtimeHub.getConnectedCount(),
      timestamp: new Date().toISOString()
    });
  } catch {
    res.status(503).json({ status: 'DB_UNAVAILABLE', timestamp: new Date().toISOString() });
  }
});
export default r;
