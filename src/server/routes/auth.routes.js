import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { signedIn } from '../middleware/guards.js';
import { loginIpLimiter, loginLimiter } from '../middleware/security.middleware.js';

// /api/auth
const r = Router();
r.post('/login', loginIpLimiter, loginLimiter, auth.login);
r.post('/refresh', loginIpLimiter, auth.refreshToken);
r.post('/change-password', signedIn, auth.changePassword);
r.get('/me', signedIn, auth.getMe);
export default r;
