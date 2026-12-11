import { Router } from 'express';
import * as events from '../controllers/event.controller.js';
import { allow, signedIn, ENTRY_STAFF } from '../middleware/guards.js';

// /api/events — workshops, talks and visits
const r = Router();
r.get('/', signedIn, events.listEvents);
r.post('/', allow('SUPER_ADMIN'), events.createEvent);
r.post('/entry/check-in', allow(...ENTRY_STAFF), events.checkInEventEntry);
r.get('/:id/registrations', allow(...ENTRY_STAFF), events.getEventRegistrations);
r.post('/:id/register', allow('STUDENT'), events.registerForEvent);
r.delete('/:id/register', allow('STUDENT'), events.cancelEventRegistration);
r.get('/:id/pass', allow('STUDENT'), events.getEventPass);
export default r;
