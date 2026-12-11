import { Router } from 'express';
import * as evaluation from '../controllers/evaluation.controller.js';
import { allow, ADMINS } from '../middleware/guards.js';

// /api/evaluation — judges
const r = Router();
r.get('/projects', allow('JUDGE', ...ADMINS), evaluation.getAssignedProjects);
r.get('/projects/:id', allow('JUDGE', ...ADMINS), evaluation.getProjectDetails);
r.post('/scores/save-draft', allow('JUDGE'), evaluation.saveDraftScores);
r.post('/scores/submit', allow('JUDGE'), evaluation.submitEvaluation);
r.post('/corrections/request', allow('JUDGE'), evaluation.requestScoreCorrection);
export default r;
