import { Router } from 'express';
import * as student from '../controllers/student.controller.js';
import { allow, signedIn } from '../middleware/guards.js';

// /api/students — student app
const r = Router();
r.get('/me', allow('STUDENT'), student.getStudentProfile);
r.patch('/me/profile', allow('STUDENT'), student.updateStudentProfile);
r.get('/me/id-card', signedIn, student.getStudentIdCard);
r.get('/me/evaluation', allow('STUDENT'), student.getStudentEvaluationStatus);
export default r;
