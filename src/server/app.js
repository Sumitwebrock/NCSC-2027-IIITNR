import express from 'express';
import path from 'path';
import { ENV } from './config/env.js';
import { corsMiddleware, securityHeaders, apiLimiter } from './middleware/security.middleware.js';
import { createApiRouter } from './routes/index.js';
import { apiErrorHandler } from './middleware/error.middleware.js';

export { apiErrorHandler };

/**
 * The Express API (all /api routes and /uploads).
 * - server.js mounts it in front of Next.js for one long-running process.
 * - pages/api/[...path].js runs it as a serverless function on Vercel.
 * Routes live in ./routes (one file per module), logic in ./controllers and ./services.
 */
export function createApiApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', ENV.TRUST_PROXY);
  app.use(securityHeaders);
  app.use(corsMiddleware);
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiLimiter);
  app.use('/api', createApiRouter());

  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  return app;
}
