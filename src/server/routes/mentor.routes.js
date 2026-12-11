import { Router } from 'express';
import * as mentor from '../controllers/mentor.controller.js';
import { allow, ADMINS } from '../middleware/guards.js';

// /api/mentor — state mentors
const r = Router();
r.get('/students', allow('MENTOR', ...ADMINS), mentor.getMyStudents);
r.post('/pre-register', allow('MENTOR', 'SUPER_ADMIN'), mentor.preRegisterStudent);
r.get('/tracking', allow('MENTOR', ...ADMINS), mentor.getMentorTracking);
r.post('/announcements', allow('MENTOR', ...ADMINS), mentor.postStateAnnouncement);
export default r;
