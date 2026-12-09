import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { autoAllocateProjectsToPanels } from '../services/autoAllocation.service.js';
import { generateLoginPassword } from '../services/idCardGenerator.service.js';
import { notifyInBackground, sendToAudience } from '../services/push.service.js';

const execFileAsync = promisify(execFile);

export async function getSuperAdminOverview(req: Request, res: Response) {
  try {
    const totalStudents = await prisma.student.count();
    const registered = await prisma.student.count({ where: { registrationStatus: 'REGISTERED' } });
    const checkedIn = await prisma.student.count({ where: { checkedInAt: { not: null } } });
    const openTickets = await prisma.ticket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } });
    const totalPanels = await prisma.panel.count();
    const totalEvaluations = await prisma.evaluation.count({ where: { status: { in: ['SUBMITTED', 'LOCKED'] } } });

    // Settings
    const settings = await prisma.systemSetting.findMany();
    const settingsMap = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    // Panels evaluation progress
    const panels = await prisma.panel.findMany({
      include: {
        projects: {
          include: {
            evaluations: true
          }
        }
      }
    });

    const panelProgress = panels.map(p => {
      const total = p.projects.length;
      const evaluated = p.projects.filter(proj => proj.evaluations.some(e => e.status === 'SUBMITTED' || e.status === 'LOCKED')).length;
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        totalProjects: total,
        evaluatedProjects: evaluated,
        percentage: total > 0 ? Math.round((evaluated / total) * 100) : 0
      };
    });

    const recentLogs = await prisma.auditLog.findMany({
      take: 15,
      orderBy: { timestamp: 'desc' }
    });

    return res.status(200).json({
      metrics: {
        totalStudents,
        registered,
        checkedIn,
        openTickets,
        totalPanels,
        totalEvaluations
      },
      controls: {
        registrationOpen: settingsMap['registration_open'] === 'true',
        scoreEditingLocked: settingsMap['score_editing_locked'] === 'true',
        resultsPublished: settingsMap['results_published'] === 'true'
      },
      panelProgress,
      recentLogs
    });
  } catch (error) {
    console.error('getSuperAdminOverview error:', error);
    return res.status(500).json({ error: 'Failed to fetch overview' });
  }
}

export async function getRolePermissionsMatrix(req: Request, res: Response) {
  try {
    const permissions = await prisma.rolePermission.findMany({
      orderBy: [{ permissionKey: 'asc' }, { role: 'asc' }]
    });

    return res.status(200).json(permissions);
  } catch (error) {
    console.error('getRolePermissionsMatrix error:', error);
    return res.status(500).json({ error: 'Failed to fetch permissions' });
  }
}

export async function updateRolePermission(req: Request, res: Response) {
  try {
    const { role, permissionKey, allowed } = req.body;
    if (!role || !permissionKey || allowed === undefined) {
      return res.status(400).json({ error: 'role, permissionKey, and allowed are required' });
    }

    const updated = await prisma.rolePermission.upsert({
      where: {
        role_permissionKey: { role, permissionKey }
      },
      update: { allowed },
      create: { role, permissionKey, allowed }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'RBAC_PERMISSION_UPDATED',
      record: `${role}:${permissionKey}`,
      details: { allowed },
      ipAddress: req.ip
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error('updateRolePermission error:', error);
    return res.status(500).json({ error: 'Failed to update permission' });
  }
}

export async function createAdminUser(req: Request, res: Response) {
  try {
    const { username, fullName, email, phone, role } = req.body;
    if (!username || !fullName) {
      return res.status(400).json({ error: 'Username and Full Name are required' });
    }

    if (role && !['ADMIN', 'MENTOR', 'REG_DESK', 'JUDGE', 'HELPDESK', 'VOLUNTEER'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    const initialPassword = generateLoginPassword();
    const passwordHash = await bcrypt.hash(initialPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        username: username.trim(),
        fullName,
        email,
        phone,
        role: role || 'ADMIN',
        passwordHash,
        mustChangePassword: true
      }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'ADMIN_ACCOUNT_CREATED',
      record: `User: ${newUser.username}`,
      details: { role: newUser.role },
      ipAddress: req.ip
    });

    return res.status(201).json({
      message: 'Admin account created successfully',
      user: { id: newUser.id, username: newUser.username, fullName: newUser.fullName, role: newUser.role, email: newUser.email },
      initialPassword
    });
  } catch (error) {
    console.error('createAdminUser error:', error);
    return res.status(500).json({ error: 'Failed to create user' });
  }
}

export async function listStatesAndMentors(req: Request, res: Response) {
  try {
    const states = await prisma.state.findMany({
      include: {
        mentor: {
          select: { id: true, username: true, fullName: true, email: true, phone: true }
        },
        _count: {
          select: { students: true }
        },
        students: {
          where: { checkedInAt: { not: null } },
          select: { id: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    const mentorsList = await prisma.user.findMany({
      where: { role: 'MENTOR' },
      select: { id: true, username: true, fullName: true }
    });

    const result = states.map(s => ({
      id: s.id,
      code: s.code,
      name: s.name,
      mentor: s.mentor,
      totalStudents: s._count.students,
      checkedInStudents: s.students.length
    }));

    return res.status(200).json({
      states: result,
      availableMentors: mentorsList
    });
  } catch (error) {
    console.error('listStatesAndMentors error:', error);
    return res.status(500).json({ error: 'Failed to load states and mentors' });
  }
}

export async function assignStateMentor(req: Request, res: Response) {
  try {
    const { stateId, mentorUserId, createNewMentor, newMentorName, newMentorUsername } = req.body;
    if (!stateId) return res.status(400).json({ error: 'stateId required' });

    let finalMentorId = mentorUserId;
    let tempPassword: string | undefined;

    if (createNewMentor && newMentorUsername) {
      tempPassword = generateLoginPassword();
      const passwordHash = await bcrypt.hash(tempPassword, 10);
      const created = await prisma.user.create({
        data: {
          username: newMentorUsername.trim(),
          fullName: newMentorName || `Mentor ${newMentorUsername}`,
          role: 'MENTOR',
          stateId,
          passwordHash,
          mustChangePassword: true
        }
      });
      finalMentorId = created.id;
    }

    const updatedState = await prisma.state.update({
      where: { id: stateId },
      data: { mentorUserId: finalMentorId },
      include: { mentor: { select: { id: true, username: true, fullName: true, email: true, phone: true } } }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'MENTOR_ASSIGNED',
      record: `State: ${updatedState.name}`,
      details: { mentor: updatedState.mentor?.username || 'Unassigned' },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: 'Mentor assignment updated successfully',
      state: updatedState,
      ...(tempPassword ? { initialPassword: tempPassword } : {})
    });
  } catch (error) {
    console.error('assignStateMentor error:', error);
    return res.status(500).json({ error: 'Failed to assign mentor' });
  }
}

export async function runAutoAllocation(req: Request, res: Response) {
  try {
    const result = await autoAllocateProjectsToPanels();

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'AUTO_ALLOCATION_EXECUTED',
      record: 'Panels & Projects',
      details: { allocatedCount: result.allocatedCount },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: `Successfully allocated ${result.allocatedCount} projects across panels.`,
      result
    });
  } catch (error: any) {
    console.error('runAutoAllocation error:', error);
    return res.status(500).json({ error: error.message || 'Auto-allocation failed' });
  }
}

export async function approveAndPublishResults(req: Request, res: Response) {
  try {
    // 1. Gather all submitted evaluations grouped by project
    const projects = await prisma.project.findMany({
      include: {
        evaluations: {
          where: { status: { in: ['SUBMITTED', 'LOCKED'] } }
        }
      }
    });

    const evaluatedProjects = projects.filter(p => p.evaluations.length > 0);

    // Compute average score per project and rank them
    const projectScores = evaluatedProjects.map(p => {
      const avg = p.evaluations.reduce((sum, e) => sum + e.totalScore, 0) / p.evaluations.length;
      return {
        projectId: p.id,
        avgScore: Math.round(avg * 10) / 10
      };
    }).sort((a, b) => b.avgScore - a.avgScore);

    // Upsert Result records with ranking
    for (let i = 0; i < projectScores.length; i++) {
      const ps = projectScores[i];
      const rank = i + 1;
      let grade = 'Participation';
      if (rank <= 5) grade = 'National Gold Medal';
      else if (rank <= 15) grade = 'National Silver Medal';
      else if (rank <= 30) grade = 'Special Recognition';
      else if (ps.avgScore >= 35) grade = 'Grade A+';

      await prisma.result.upsert({
        where: { projectId: ps.projectId },
        update: {
          finalScore: ps.avgScore,
          rank,
          grade,
          approvedBy: req.user?.username || 'superadmin',
          publishedAt: new Date()
        },
        create: {
          projectId: ps.projectId,
          finalScore: ps.avgScore,
          rank,
          grade,
          approvedBy: req.user?.username || 'superadmin',
          publishedAt: new Date()
        }
      });
    }

    // Update system setting
    await prisma.systemSetting.upsert({
      where: { key: 'results_published' },
      update: { value: 'true' },
      create: { key: 'results_published', value: 'true' }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'RESULTS_APPROVED_PUBLISHED',
      record: 'NCSC Results 2026',
      details: { totalRanked: projectScores.length },
      ipAddress: req.ip
    });

    notifyInBackground(() => sendToAudience('STUDENTS', {
      title: '🏆 NCSC results are out',
      body: 'Evaluation results have been published. Tap to see yours.',
      url: '/student/evaluation',
      tag: 'results'
    }));

    return res.status(200).json({
      message: `Results approved and published for ${projectScores.length} projects. Scores are now visible to participants.`,
      totalRanked: projectScores.length
    });
  } catch (error) {
    console.error('approveAndPublishResults error:', error);
    return res.status(500).json({ error: 'Failed to approve results' });
  }
}

export async function updateSystemToggle(req: Request, res: Response) {
  try {
    const { key, value } = req.body;
    if (!key || value === undefined) return res.status(400).json({ error: 'key and value required' });

    const setting = await prisma.systemSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'SYSTEM_SETTING_TOGGLED',
      record: `Setting: ${key}`,
      details: { value: String(value) },
      ipAddress: req.ip
    });

    return res.status(200).json(setting);
  } catch (error) {
    console.error('updateSystemToggle error:', error);
    return res.status(500).json({ error: 'Failed to update system toggle' });
  }
}

export async function getAuditLogs(req: Request, res: Response) {
  try {
    const { role, action, date } = req.query;
    const where: any = {};

    if (role && role !== 'ALL') where.role = String(role);
    if (action && action !== 'ALL') where.action = { contains: String(action) };

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { username: true, fullName: true } }
      },
      orderBy: { timestamp: 'desc' },
      take: 200
    });

    return res.status(200).json(logs);
  } catch (error) {
    console.error('getAuditLogs error:', error);
    return res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
}

export async function createDatabaseBackup(req: Request, res: Response) {
  try {
    const backupDir = path.join(process.cwd(), 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const filename = `ncsc-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.dump`;
    const destPath = path.join(backupDir, filename);

    // pg_dump does not understand Prisma-only URL params (connection_limit, schema, ...)
    const dbUrl = new URL(process.env.DATABASE_URL || '');
    dbUrl.search = '';
    try {
      await execFileAsync('pg_dump', ['--format=custom', '--no-owner', `--file=${destPath}`, dbUrl.toString()], {
        timeout: 5 * 60 * 1000
      });
    } catch (dumpErr: any) {
      console.error('pg_dump failed:', dumpErr?.stderr || dumpErr);
      return res.status(500).json({
        error: dumpErr?.code === 'ENOENT'
          ? 'pg_dump is not installed on the server.'
          : 'Database backup failed. Check server logs.'
      });
    }

    await logAuditEvent({
      userId: req.user?.id,
      role: 'SUPER_ADMIN',
      action: 'DATABASE_BACKUP_CREATED',
      record: filename,
      details: { path: `backups/${filename}` },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: `Database snapshot saved to backups/${filename}`,
      filename,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('createDatabaseBackup error:', error);
    return res.status(500).json({ error: 'Failed to create database backup' });
  }
}
