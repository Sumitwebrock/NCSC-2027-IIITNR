import { Router } from 'express';
import * as reg from '../controllers/registration.controller.js';
import { allow, signedIn, DESK } from '../middleware/guards.js';

// /api/registration — registration desk
const r = Router();
r.get('/search', signedIn, reg.searchParticipants);
r.post('/verify-duplicate', signedIn, reg.checkDuplicate);
r.post('/new', allow('REG_DESK', 'SUPER_ADMIN'), reg.registerNewStudent);
r.post('/check-in', allow('REG_DESK', 'SUPER_ADMIN'), reg.checkInParticipant);
r.post('/reissue-login', allow(...DESK), reg.reissueStudentLogin);
r.post('/corrections', allow(...DESK), reg.submitCorrection);
r.get('/statistics', signedIn, reg.getRegistrationStatistics);
export default r;
