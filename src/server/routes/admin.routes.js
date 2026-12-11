import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import * as users from '../controllers/users.controller.js';
import { allow, signedIn, ADMINS } from '../middleware/guards.js';

// /api/admin — operations, user accounts, announcements, schedule
const r = Router();
r.get('/operations', allow(...ADMINS), admin.getOperationsOverview);

r.get('/users', allow(...ADMINS), users.listUsers);
r.post('/users', allow(...ADMINS), users.createUser);
r.post('/users/bulk', allow(...ADMINS), users.bulkCreateUsers);
r.patch('/users/:id', allow(...ADMINS), users.updateUser);
r.post('/users/:id/reset-password', allow(...ADMINS), users.resetUserPassword);
r.post('/students/import', allow('MENTOR', ...ADMINS), users.importStudents);

r.get('/announcements', signedIn, admin.manageAnnouncements);
r.post('/announcements', allow(...ADMINS), admin.manageAnnouncements);
r.get('/schedule', signedIn, admin.getScheduleSessions);
r.post('/schedule', allow(...ADMINS), admin.saveScheduleSession);
export default r;
