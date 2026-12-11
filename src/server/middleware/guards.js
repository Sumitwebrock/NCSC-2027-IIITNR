import { authenticateToken } from './auth.middleware.js';
import { requireRole } from './rbac.middleware.js';

/** Any signed-in user. */
export const signedIn = authenticateToken;

/** Signed-in user with one of these roles (SUPER_ADMIN always passes). */
export const allow = (...roles) => [authenticateToken, requireRole(...roles)];

/** Role groups used across many routes. */
export const ADMINS = ['ADMIN', 'SUPER_ADMIN'];
export const DESK = ['REG_DESK', ...ADMINS];
export const ENTRY_STAFF = ['VOLUNTEER', 'REG_DESK', ...ADMINS];
