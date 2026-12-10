// One process serves everything: the Express API on /api and /uploads, and the
// Next.js portal pages for every other path.
import http from 'node:http';
import next from 'next';
import { ENV } from './src/server/config/env.js';
import { prisma } from './src/server/config/prisma.js';
import { realtimeHub } from './src/server/realtime/hub.js';
import { createApiApp, apiErrorHandler } from './src/server/app.js';

const dev = !ENV.IS_PROD;
const nextApp = next({ dev, hostname: '0.0.0.0', port: ENV.PORT });
const handleNext = nextApp.getRequestHandler();

await nextApp.prepare();

const app = createApiApp();
app.all('*', (req, res) => handleNext(req, res));
app.use(apiErrorHandler);

const server = http.createServer(app);

// Long-lived SSE connections: do not let Node time them out.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 0;

// Next.js dev hot reload talks over WebSocket upgrades.
server.on('upgrade', (req, socket, head) => nextApp.getUpgradeHandler()(req, socket, head));

server.listen(ENV.PORT, () => {
  console.log(
    `🚀 NCSC Platform running on http://localhost:${ENV.PORT} (${ENV.NODE_ENV}${ENV.DEMO_MODE ? ', DEMO MODE' : ''})`
  );
  console.log(`📍 Host: ${ENV.HOST_INSTITUTE} · ${ENV.EVENT_NAME}`);
});

// Graceful shutdown so deploys/restarts don't drop in-flight requests
let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down...`);
  realtimeHub.closeAll();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
