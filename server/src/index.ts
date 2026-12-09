import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { ENV } from './config/env.js';
import { authenticateToken } from './middleware/auth.middleware.js';
import { requireRole } from './middleware/rbac.middleware.js';
import { realtimeHub } from './realtime/hub.js';
import { prisma } from './config/prisma.js';
import { corsMiddleware, securityHeaders, apiLimiter, loginLimiter, loginIpLimiter } from './middleware/security.middleware.js';

// Controllers
import * as authCtrl from './controllers/auth.controller.js';
import * as regCtrl from './controllers/registration.controller.js';
import * as mentorCtrl from './controllers/mentor.controller.js';
import * as studentCtrl from './controllers/student.controller.js';
import * as evalCtrl from './controllers/evaluation.controller.js';
import * as eventCtrl from './controllers/event.controller.js';
import * as ticketCtrl from './controllers/ticket.controller.js';
import * as adminCtrl from './controllers/admin.controller.js';
import * as superadminCtrl from './controllers/superadmin.controller.js';
import * as volunteerCtrl from './controllers/volunteer.controller.js';
import * as pushCtrl from './controllers/push.controller.js';
import * as usersCtrl from './controllers/users.controller.js';

const app = express();
const server = http.createServer(app);

app.disable('x-powered-by');
app.set('trust proxy', ENV.TRUST_PROXY);
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use('/api', apiLimiter);

// Realtime SSE stream: client first gets a short-lived ticket (authenticated), then opens the stream.
app.post('/api/realtime/ticket', authenticateToken, (req, res) => {
  res.json({ ticket: realtimeHub.issueStreamTicket(req.user!) });
});
app.get('/api/realtime/stream', (req, res) => realtimeHub.handleStream(req, res));

// ---------------- PUSH NOTIFICATIONS ----------------
app.get('/api/push/public-key', pushCtrl.getPublicKey);
app.post('/api/push/subscribe', authenticateToken, pushCtrl.subscribe);
app.post('/api/push/unsubscribe', authenticateToken, pushCtrl.unsubscribe);
app.post('/api/push/test', authenticateToken, pushCtrl.sendTest);

// ---------------- AUTH ROUTES ----------------
app.post('/api/auth/login', loginIpLimiter, loginLimiter, authCtrl.login);
app.post('/api/auth/refresh', loginIpLimiter, authCtrl.refreshToken);
app.post('/api/auth/change-password', authenticateToken, authCtrl.changePassword);
app.get('/api/auth/me', authenticateToken, authCtrl.getMe);

// ---------------- REGISTRATION DESK ROUTES ----------------
app.get('/api/registration/search', authenticateToken, regCtrl.searchParticipants);
app.post('/api/registration/verify-duplicate', authenticateToken, regCtrl.checkDuplicate);
app.post('/api/registration/new', authenticateToken, requireRole('REG_DESK', 'SUPER_ADMIN'), regCtrl.registerNewStudent);
app.post('/api/registration/check-in', authenticateToken, requireRole('REG_DESK', 'SUPER_ADMIN'), regCtrl.checkInParticipant);
app.post('/api/registration/reissue-login', authenticateToken, requireRole('REG_DESK', 'ADMIN', 'SUPER_ADMIN'), regCtrl.reissueStudentLogin);
app.post('/api/registration/corrections', authenticateToken, requireRole('REG_DESK', 'ADMIN', 'SUPER_ADMIN'), regCtrl.submitCorrection);
app.get('/api/registration/statistics', authenticateToken, regCtrl.getRegistrationStatistics);

// ---------------- STATE MENTOR ROUTES ----------------
app.get('/api/mentor/students', authenticateToken, requireRole('MENTOR', 'ADMIN', 'SUPER_ADMIN'), mentorCtrl.getMyStudents);
app.post('/api/mentor/pre-register', authenticateToken, requireRole('MENTOR', 'SUPER_ADMIN'), mentorCtrl.preRegisterStudent);
app.get('/api/mentor/tracking', authenticateToken, requireRole('MENTOR', 'ADMIN', 'SUPER_ADMIN'), mentorCtrl.getMentorTracking);
app.post('/api/mentor/announcements', authenticateToken, requireRole('MENTOR', 'ADMIN', 'SUPER_ADMIN'), mentorCtrl.postStateAnnouncement);

// ---------------- STUDENT PORTAL ROUTES ----------------
app.get('/api/students/me', authenticateToken, requireRole('STUDENT'), studentCtrl.getStudentProfile);
app.patch('/api/students/me/profile', authenticateToken, requireRole('STUDENT'), studentCtrl.updateStudentProfile);
app.get('/api/students/me/id-card', authenticateToken, studentCtrl.getStudentIdCard);
app.get('/api/students/me/evaluation', authenticateToken, requireRole('STUDENT'), studentCtrl.getStudentEvaluationStatus);

// ---------------- EVALUATION PANEL (JUDGE) ROUTES ----------------
app.get('/api/evaluation/projects', authenticateToken, requireRole('JUDGE', 'ADMIN', 'SUPER_ADMIN'), evalCtrl.getAssignedProjects);
app.get('/api/evaluation/projects/:id', authenticateToken, requireRole('JUDGE', 'ADMIN', 'SUPER_ADMIN'), evalCtrl.getProjectDetails);
app.post('/api/evaluation/scores/save-draft', authenticateToken, requireRole('JUDGE'), evalCtrl.saveDraftScores);
app.post('/api/evaluation/scores/submit', authenticateToken, requireRole('JUDGE'), evalCtrl.submitEvaluation);
app.post('/api/evaluation/corrections/request', authenticateToken, requireRole('JUDGE'), evalCtrl.requestScoreCorrection);

// ---------------- EVENTS & WORKSHOPS ROUTES ----------------
app.get('/api/events', authenticateToken, eventCtrl.listEvents);
app.post('/api/events', authenticateToken, requireRole('SUPER_ADMIN'), eventCtrl.createEvent);
app.get('/api/events/:id/registrations', authenticateToken, requireRole('VOLUNTEER', 'REG_DESK', 'SUPER_ADMIN', 'ADMIN'), eventCtrl.getEventRegistrations);
app.post('/api/events/:id/register', authenticateToken, requireRole('STUDENT'), eventCtrl.registerForEvent);
app.delete('/api/events/:id/register', authenticateToken, requireRole('STUDENT'), eventCtrl.cancelEventRegistration);
app.get('/api/events/:id/pass', authenticateToken, requireRole('STUDENT'), eventCtrl.getEventPass);
app.post('/api/events/entry/check-in', authenticateToken, requireRole('VOLUNTEER', 'REG_DESK', 'ADMIN', 'SUPER_ADMIN'), eventCtrl.checkInEventEntry);

// ---------------- VOLUNTEER PORTAL ROUTES ----------------
app.get('/api/volunteer/overview', authenticateToken, requireRole('VOLUNTEER', 'ADMIN', 'SUPER_ADMIN'), volunteerCtrl.getVolunteerOverview);
app.post('/api/volunteer/verify-qr', authenticateToken, requireRole('VOLUNTEER', 'REG_DESK', 'ADMIN', 'SUPER_ADMIN'), volunteerCtrl.verifyParticipantQR);
app.post('/api/volunteer/event-entry', authenticateToken, requireRole('VOLUNTEER', 'REG_DESK', 'ADMIN', 'SUPER_ADMIN'), volunteerCtrl.checkInEventEntryManualOrQR);

// ---------------- HELPDESK & TICKETS ROUTES ----------------
app.get('/api/tickets', authenticateToken, ticketCtrl.listTickets);
app.post('/api/tickets', authenticateToken, ticketCtrl.createTicket);
app.get('/api/tickets/:id', authenticateToken, ticketCtrl.getTicketDetails);
app.post('/api/tickets/:id/response', authenticateToken, ticketCtrl.addTicketResponse);
app.patch('/api/tickets/:id/status', authenticateToken, requireRole('HELPDESK', 'ADMIN', 'SUPER_ADMIN', 'STUDENT'), ticketCtrl.updateTicketStatus);
app.post('/api/tickets/:id/escalate', authenticateToken, requireRole('HELPDESK', 'ADMIN', 'SUPER_ADMIN'), ticketCtrl.escalateTicket);

// ---------------- ADMIN LEVEL 1 ROUTES ----------------
app.get('/api/admin/operations', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), adminCtrl.getOperationsOverview);
app.get('/api/admin/users', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.listUsers);
app.post('/api/admin/users', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.createUser);
app.post('/api/admin/users/bulk', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.bulkCreateUsers);
app.patch('/api/admin/users/:id', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.updateUser);
app.post('/api/admin/students/import', authenticateToken, requireRole('MENTOR', 'ADMIN', 'SUPER_ADMIN'), usersCtrl.importStudents);
app.post('/api/admin/users/:id/reset-password', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), usersCtrl.resetUserPassword);
app.get('/api/admin/announcements', authenticateToken, adminCtrl.manageAnnouncements);
app.post('/api/admin/announcements', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), adminCtrl.manageAnnouncements);
app.get('/api/admin/schedule', authenticateToken, adminCtrl.getScheduleSessions);
app.post('/api/admin/schedule', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), adminCtrl.saveScheduleSession);

// ---------------- SUPER ADMIN LEVEL 2 ROUTES ----------------
app.get('/api/superadmin/overview', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.getSuperAdminOverview);
app.get('/api/superadmin/rbac', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.getRolePermissionsMatrix);
app.put('/api/superadmin/rbac', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.updateRolePermission);
app.post('/api/superadmin/admins', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.createAdminUser);
app.get('/api/superadmin/states', authenticateToken, requireRole('SUPER_ADMIN', 'ADMIN'), superadminCtrl.listStatesAndMentors);
app.post('/api/superadmin/states/assign-mentor', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.assignStateMentor);
app.post('/api/superadmin/panels/auto-allocate', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.runAutoAllocation);
app.post('/api/superadmin/results/approve', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.approveAndPublishResults);
app.post('/api/superadmin/settings/toggle', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.updateSystemToggle);
app.get('/api/superadmin/audit-logs', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.getAuditLogs);
app.post('/api/superadmin/backup', authenticateToken, requireRole('SUPER_ADMIN'), superadminCtrl.createDatabaseBackup);

// Static uploads serving
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Health check endpoint (also verifies the database is reachable)
app.get('/api/health', async (_req, res) => {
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

// Unknown API routes return JSON 404 instead of the SPA page
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// Serve built client PWA if available
const clientDistPath = path.join(process.cwd(), 'client', 'dist');
app.use(express.static(clientDistPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Last-resort error handler: never leak stack traces to clients
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  if (res.headersSent) return;
  const status = err?.type === 'entity.too.large' ? 413 : err?.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
});

// Long-lived SSE connections: do not let Node time them out.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 0;

server.listen(ENV.PORT, () => {
  console.log(`🚀 NCSC Platform API Server running on port ${ENV.PORT} (${ENV.NODE_ENV}${ENV.DEMO_MODE ? ', DEMO MODE' : ''})`);
  console.log(`📍 Host: ${ENV.HOST_INSTITUTE} · ${ENV.EVENT_NAME}`);
});

// Graceful shutdown so deploys/restarts don't drop in-flight requests
let shuttingDown = false;
async function shutdown(signal: string) {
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
