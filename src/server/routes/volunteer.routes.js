import { Router } from 'express';
import * as volunteer from '../controllers/volunteer.controller.js';
import { allow, ADMINS, ENTRY_STAFF } from '../middleware/guards.js';

// /api/volunteer — entry scanning
const r = Router();
r.get('/overview', allow('VOLUNTEER', ...ADMINS), volunteer.getVolunteerOverview);
r.post('/verify-qr', allow(...ENTRY_STAFF), volunteer.verifyParticipantQR);
r.post('/event-entry', allow(...ENTRY_STAFF), volunteer.checkInEventEntryManualOrQR);
export default r;
