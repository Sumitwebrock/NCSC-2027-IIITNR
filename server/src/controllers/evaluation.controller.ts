import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';

export async function getJudgePanel(judgeId: string) {
  const panelJudge = await prisma.panelJudge.findFirst({
    where: { judgeId },
    include: { panel: true }
  });
  return panelJudge?.panel || null;
}

export async function getAssignedProjects(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    let panel = await getJudgePanel(req.user.id);
    // If Admin/Super Admin, allow specifying panelId in query
    if (!panel && (req.user.role === 'SUPER_ADMIN' || req.user.role === 'ADMIN')) {
      const panelId = req.query.panelId as string;
      if (panelId) {
        panel = await prisma.panel.findUnique({ where: { id: panelId } });
      } else {
        panel = await prisma.panel.findFirst();
      }
    }

    if (!panel) {
      return res.status(404).json({ error: 'No panel assigned to this judge account' });
    }

    const projects = await prisma.project.findMany({
      where: { panelId: panel.id },
      include: {
        student: {
          include: { state: true }
        },
        evaluations: {
          where: { judgeId: req.user.id }
        }
      },
      orderBy: { slotTime: 'asc' }
    });

    const criteria = await prisma.scoringCriterion.findMany({
      orderBy: { order: 'asc' }
    });

    const metrics = {
      totalAssigned: projects.length,
      submitted: projects.filter(p => p.evaluations.some(e => e.status === 'SUBMITTED' || e.status === 'LOCKED')).length,
      inProgress: projects.filter(p => p.evaluations.some(e => e.status === 'DRAFT')).length,
      pending: projects.filter(p => p.evaluations.length === 0).length
    };

    return res.status(200).json({
      panel,
      metrics,
      criteria,
      projects
    });
  } catch (error) {
    console.error('getAssignedProjects error:', error);
    return res.status(500).json({ error: 'Failed to fetch assigned projects' });
  }
}

export async function getProjectDetails(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        student: {
          include: { state: true }
        },
        panel: true,
        attachments: true,
        evaluations: {
          where: { judgeId: req.user?.id }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Scoped access check: Judge must belong to the project's panel
    if (req.user?.role === 'JUDGE') {
      const panel = await getJudgePanel(req.user.id);
      if (!panel || panel.id !== project.panelId) {
        return res.status(403).json({ error: 'Access denied: You are not assigned to this project panel' });
      }
    }

    return res.status(200).json(project);
  } catch (error) {
    console.error('getProjectDetails error:', error);
    return res.status(500).json({ error: 'Failed to fetch project details' });
  }
}

export async function saveDraftScores(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { projectId, scores, remarks } = req.body;

    if (!projectId || !scores) {
      return res.status(400).json({ error: 'Project ID and scores are required' });
    }

    const totalScore = Object.values(scores as Record<string, number>).reduce((a, b) => a + Number(b), 0);

    const evaluation = await prisma.evaluation.upsert({
      where: {
        projectId_judgeId: {
          projectId,
          judgeId: req.user.id
        }
      },
      update: {
        scoresJson: JSON.stringify(scores),
        totalScore,
        remarks: remarks || '',
        status: 'DRAFT'
      },
      create: {
        projectId,
        judgeId: req.user.id,
        scoresJson: JSON.stringify(scores),
        totalScore,
        remarks: remarks || '',
        status: 'DRAFT'
      }
    });

    return res.status(200).json({
      message: 'Draft score saved successfully',
      evaluation
    });
  } catch (error) {
    console.error('saveDraftScores error:', error);
    return res.status(500).json({ error: 'Failed to save draft evaluation' });
  }
}

export async function submitEvaluation(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { projectId, scores, remarks } = req.body;

    if (!projectId || !scores) {
      return res.status(400).json({ error: 'Project ID and scores are required' });
    }

    // Check if score editing is globally locked
    const lockSetting = await prisma.systemSetting.findUnique({ where: { key: 'score_editing_locked' } });
    if (lockSetting?.value === 'true') {
      return res.status(403).json({ error: 'Score submission is currently locked by the Super Administrator.' });
    }

    // Validate that each score is between 1 and 10
    for (const [key, val] of Object.entries(scores)) {
      const num = Number(val);
      if (isNaN(num) || num < 0 || num > 10) {
        return res.status(400).json({ error: `Invalid score for ${key}: must be between 0 and 10.` });
      }
    }

    const totalScore = Object.values(scores as Record<string, number>).reduce((a, b) => a + Number(b), 0);

    const evaluation = await prisma.evaluation.upsert({
      where: {
        projectId_judgeId: {
          projectId,
          judgeId: req.user.id
        }
      },
      update: {
        scoresJson: JSON.stringify(scores),
        totalScore,
        remarks: remarks || '',
        status: 'SUBMITTED',
        submittedAt: new Date()
      },
      create: {
        projectId,
        judgeId: req.user.id,
        scoresJson: JSON.stringify(scores),
        totalScore,
        remarks: remarks || '',
        status: 'SUBMITTED',
        submittedAt: new Date()
      }
    });

    await logAuditEvent({
      userId: req.user.id,
      role: 'JUDGE',
      action: 'SCORE_SUBMITTED',
      record: `Project ID: ${projectId}`,
      details: { totalScore, judge: req.user.username },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: 'Evaluation submitted and locked successfully. Changes now require Super Admin approval.',
      evaluation
    });
  } catch (error) {
    console.error('submitEvaluation error:', error);
    return res.status(500).json({ error: 'Failed to submit evaluation' });
  }
}

export async function requestScoreCorrection(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { evaluationId, reason } = req.body;

    if (!evaluationId || !reason) {
      return res.status(400).json({ error: 'Evaluation ID and reason are required' });
    }

    const evaluation = await prisma.evaluation.findUnique({
      where: { id: evaluationId }
    });

    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }

    const correction = await prisma.evaluationCorrection.create({
      data: {
        evaluationId,
        requestedBy: req.user.username,
        reason,
        status: 'PENDING'
      }
    });

    await prisma.evaluation.update({
      where: { id: evaluationId },
      data: { status: 'CORRECTION_REQUESTED' }
    });

    await logAuditEvent({
      userId: req.user.id,
      role: 'JUDGE',
      action: 'SCORE_CORRECTION_REQUESTED',
      record: `Evaluation: ${evaluationId}`,
      details: { reason, requestedBy: req.user.username },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: 'Score correction request submitted. Awaiting Super Admin review.',
      correction
    });
  } catch (error) {
    console.error('requestScoreCorrection error:', error);
    return res.status(500).json({ error: 'Failed to request correction' });
  }
}
