import { Router } from 'express';
import health from './health.routes.js';
import realtime from './realtime.routes.js';
import push from './push.routes.js';
import auth from './auth.routes.js';
import registration from './registration.routes.js';
import mentor from './mentor.routes.js';
import student from './student.routes.js';
import evaluation from './evaluation.routes.js';
import events from './events.routes.js';
import volunteer from './volunteer.routes.js';
import tickets from './tickets.routes.js';
import admin from './admin.routes.js';
import superadmin from './superadmin.routes.js';
import { apiNotFound } from '../middleware/error.middleware.js';

/** Every /api route, grouped by module. Each file lists its paths with the roles allowed. */
export function createApiRouter() {
  const api = Router();
  api.use('/health', health);
  api.use('/realtime', realtime);
  api.use('/push', push);
  api.use('/auth', auth);
  api.use('/registration', registration);
  api.use('/mentor', mentor);
  api.use('/students', student);
  api.use('/evaluation', evaluation);
  api.use('/events', events);
  api.use('/volunteer', volunteer);
  api.use('/tickets', tickets);
  api.use('/admin', admin);
  api.use('/superadmin', superadmin);
  api.use(apiNotFound);
  return api;
}
