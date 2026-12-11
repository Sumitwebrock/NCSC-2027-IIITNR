import { Router } from 'express';
import * as push from '../controllers/push.controller.js';
import { signedIn } from '../middleware/guards.js';

// /api/push — phone notifications
const r = Router();
r.get('/public-key', push.getPublicKey);
r.post('/subscribe', signedIn, push.subscribe);
r.post('/unsubscribe', signedIn, push.unsubscribe);
r.post('/test', signedIn, push.sendTest);
export default r;
