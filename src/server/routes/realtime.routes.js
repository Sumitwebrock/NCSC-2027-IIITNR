import { Router } from 'express';
import { realtimeHub } from '../realtime/hub.js';
import { signedIn } from '../middleware/guards.js';

// /api/realtime — the client gets a short-lived ticket (signed in), then opens the SSE stream with it.
const r = Router();
r.post('/ticket', signedIn, (req, res) => res.json({ ticket: realtimeHub.issueStreamTicket(req.user) }));
r.get('/stream', (req, res) => realtimeHub.handleStream(req, res));
export default r;
