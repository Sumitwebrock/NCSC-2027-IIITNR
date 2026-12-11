import { Router } from 'express';
import * as sa from '../controllers/superadmin.controller.js';
import { allow, ADMINS } from '../middleware/guards.js';

// /api/superadmin — event-wide controls
const r = Router();
const superAdmin = allow('SUPER_ADMIN');
r.get('/overview', superAdmin, sa.getSuperAdminOverview);
r.get('/rbac', superAdmin, sa.getRolePermissionsMatrix);
r.put('/rbac', superAdmin, sa.updateRolePermission);
r.post('/admins', superAdmin, sa.createAdminUser);
r.get('/states', allow(...ADMINS), sa.listStatesAndMentors);
r.post('/states/assign-mentor', superAdmin, sa.assignStateMentor);
r.post('/panels/auto-allocate', superAdmin, sa.runAutoAllocation);
r.post('/results/approve', superAdmin, sa.approveAndPublishResults);
r.post('/settings/toggle', superAdmin, sa.updateSystemToggle);
r.get('/audit-logs', superAdmin, sa.getAuditLogs);
r.post('/backup', superAdmin, sa.createDatabaseBackup);
export default r;
