import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { generateLoginPassword, withNewParticipantId } from '../services/idCardGenerator.service.js';
import { checkDuplicateStudent } from '../services/duplicateCheck.service.js';

/** Roles an Admin (L1) may create/manage. Super Admin may also manage ADMIN. */
const STAFF_ROLES = ['MENTOR', 'REG_DESK', 'JUDGE', 'HELPDESK', 'VOLUNTEER'];
const PRIVILEGED = ['ADMIN', 'SUPER_ADMIN'];

function canManageRole(actorRole, targetRole) {
  if (targetRole === 'SUPER_ADMIN') return false; // only via CLI bootstrap
  if (targetRole === 'ADMIN') return actorRole === 'SUPER_ADMIN';
  return actorRole === 'ADMIN' || actorRole === 'SUPER_ADMIN';
}

const publicUser = {
  id: true,
  username: true,
  fullName: true,
  role: true,
  status: true,
  email: true,
  phone: true,
  lastLogin: true,
  mustChangePassword: true,
  createdAt: true,
  state: { select: { id: true, name: true, code: true } }
};

// ------------------------------------------------------------------ list

export async function listUsers(req, res) {
  try {
    const { role, status, q } = req.query;
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const pageSize = Math.min(200, Math.max(10, parseInt(String(req.query.pageSize || '50'), 10) || 50));
    const where = {};
    if (role && role !== 'ALL') where.role = String(role);
    if (status && status !== 'ALL') where.status = String(status);
    if (q) {
      const qStr = String(q).trim();
      where.OR = [
        { username: { contains: qStr, mode: 'insensitive' } },
        { fullName: { contains: qStr, mode: 'insensitive' } },
        { email: { contains: qStr, mode: 'insensitive' } }
      ];
    }
    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        select: publicUser,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      })
    ]);
    if (req.query.withTotal) return res.json({ users, total, page, pageSize });
    return res.json(users); // older screens expect a plain array
  } catch (error) {
    console.error('listUsers error:', error);
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
}

// ------------------------------------------------------------------ create

const createSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Username: letters, digits, . _ - only'),
  fullName: z.string().trim().min(2).max(100),
  role: z.enum([...STAFF_ROLES, 'ADMIN']),
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  stateCode: z.string().trim().max(4).optional().or(z.literal(''))
});

async function createOne(actor, input) {
  if (!canManageRole(actor.role, input.role))
    throw Object.assign(new Error(`You cannot create ${input.role} accounts`), { status: 403 });

  let stateId = null;
  if (input.stateCode) {
    const st = await prisma.state.findUnique({ where: { code: input.stateCode.toUpperCase() } });
    if (!st) throw Object.assign(new Error(`Unknown state code ${input.stateCode}`), { status: 400 });
    stateId = st.id;
  }

  const password = generateLoginPassword();
  const user = await prisma.user.create({
    data: {
      username: input.username,
      fullName: input.fullName,
      role: input.role,
      email: input.email || null,
      phone: input.phone || null,
      stateId,
      passwordHash: await bcrypt.hash(password, 10),
      mustChangePassword: true
    },
    select: publicUser
  });

  // A mentor created with a state becomes that state's mentor if it has none yet.
  if (input.role === 'MENTOR' && stateId) {
    await prisma.state.updateMany({ where: { id: stateId, mentorUserId: null }, data: { mentorUserId: user.id } });
  }
  return { user, password };
}

export async function createUser(req, res) {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  try {
    const { user, password } = await createOne(req.user, parsed.data);
    await logAuditEvent({
      userId: req.user.id,
      role: req.user.role,
      action: 'USER_CREATED',
      record: `User: ${user.username}`,
      details: { role: user.role },
      ipAddress: req.ip
    });
    return res.status(201).json({ user, initialPassword: password });
  } catch (e) {
    if (e?.code === 'P2002') return res.status(409).json({ error: 'That username is already taken' });
    if (e?.status) return res.status(e.status).json({ error: e.message });
    console.error('createUser error:', e);
    return res.status(500).json({ error: 'Failed to create user' });
  }
}

/** Bulk staff import (rows parsed from Excel/CSV on the client). Max 500 rows. */
export async function bulkCreateUsers(req, res) {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 500) : null;
  if (!rows?.length) return res.status(400).json({ error: 'rows[] required' });

  const created = [];
  const failed = [];

  for (let i = 0; i < rows.length; i++) {
    const parsed = createSchema.safeParse(rows[i]);
    if (!parsed.success) {
      failed.push({ row: i + 2, username: rows[i]?.username, error: parsed.error.issues[0]?.message || 'Invalid row' });
      continue;
    }
    try {
      const { user, password } = await createOne(req.user, parsed.data);
      created.push({ username: user.username, fullName: user.fullName, role: user.role, password });
    } catch (e) {
      failed.push({
        row: i + 2,
        username: parsed.data.username,
        error: e?.code === 'P2002' ? 'Username already exists' : e?.message || 'Failed'
      });
    }
  }

  await logAuditEvent({
    userId: req.user.id,
    role: req.user.role,
    action: 'USERS_BULK_IMPORTED',
    record: `${created.length} users`,
    details: { created: created.length, failed: failed.length },
    ipAddress: req.ip
  });
  return res.status(201).json({ created, failed });
}

// ------------------------------------------------------------------ update / disable

const updateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'DISABLED']).optional()
});

export async function updateUser(req, res) {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.id === req.user.id && parsed.data.status === 'DISABLED') {
      return res.status(400).json({ error: 'You cannot disable your own account' });
    }
    if (target.role !== 'STUDENT' && !canManageRole(req.user.role, target.role)) {
      return res.status(403).json({ error: `You cannot modify ${target.role} accounts` });
    }

    const data = { ...parsed.data };
    if (data.email === '') data.email = null;
    if (data.phone === '') data.phone = null;
    if (data.status === 'ACTIVE') Object.assign(data, { failedLoginAttempts: 0, lockedUntil: null });

    const user = await prisma.user.update({ where: { id: target.id }, data, select: publicUser });
    if (data.status === 'DISABLED') {
      // Stop sending notifications to a disabled account's devices.
      await prisma.pushSubscription.deleteMany({ where: { userId: target.id } });
    }

    await logAuditEvent({
      userId: req.user.id,
      role: req.user.role,
      action: data.status === 'DISABLED' ? 'USER_DISABLED' : data.status === 'ACTIVE' ? 'USER_ENABLED' : 'USER_UPDATED',
      record: `User: ${target.username}`,
      details: parsed.data,
      ipAddress: req.ip
    });
    return res.json(user);
  } catch (error) {
    console.error('updateUser error:', error);
    return res.status(500).json({ error: 'Failed to update user' });
  }
}

export async function resetUserPassword(req, res) {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.role !== 'STUDENT' && !canManageRole(req.user.role, target.role)) {
      return res.status(403).json({ error: `You cannot reset ${target.role} passwords` });
    }

    const tempPassword = generateLoginPassword();
    await prisma.user.update({
      where: { id: target.id },
      data: {
        passwordHash: await bcrypt.hash(tempPassword, 10),
        mustChangePassword: target.role !== 'STUDENT',
        failedLoginAttempts: 0,
        lockedUntil: null,
        status: 'ACTIVE'
      }
    });
    await logAuditEvent({
      userId: req.user.id,
      role: req.user.role,
      action: 'ADMIN_RESET_PASSWORD',
      record: `User: ${target.username}`,
      details: { resetBy: req.user.username },
      ipAddress: req.ip
    });
    return res.json({
      message: 'Temporary password generated',
      tempPassword,
      mustChangeOnLogin: target.role !== 'STUDENT'
    });
  } catch (error) {
    console.error('resetUserPassword error:', error);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
}

// ------------------------------------------------------------------ student bulk pre-registration

const studentRowSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  dateOfBirth: z.coerce.date(),
  gender: z.string().trim().max(20).optional(),
  school: z.string().trim().min(2).max(200),
  studentClass: z.string().trim().max(20).optional(),
  stateCode: z.string().trim().min(2).max(4),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z.string().trim().min(6).max(20),
  tshirtSize: z.string().trim().max(5).optional(),
  projectTitle: z.string().trim().min(2).max(300),
  projectCategory: z.string().trim().max(100).optional(),
  guideTeacher: z.string().trim().max(100).optional()
});

/**
 * Bulk pre-registration from the state lists (Excel/CSV), max 500 rows per call.
 * Mentors may only import their own state. Duplicates are skipped, not overwritten.
 */
export async function importStudents(req, res) {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 500) : null;
  if (!rows?.length) return res.status(400).json({ error: 'rows[] required' });

  let mentorStateCode = null;
  if (req.user.role === 'MENTOR') {
    const st = await prisma.state.findFirst({ where: { mentorUserId: req.user.id } });
    if (!st) return res.status(403).json({ error: 'No state assigned to you' });
    mentorStateCode = st.code;
  }

  const states = new Map((await prisma.state.findMany()).map((s) => [s.code, s]));
  const created = [];
  const skipped = [];

  for (let i = 0; i < rows.length; i++) {
    const parsed = studentRowSchema.safeParse(rows[i]);
    if (!parsed.success) {
      skipped.push({
        row: i + 2,
        fullName: rows[i]?.fullName,
        reason: `${parsed.error.issues[0]?.path.join('.')}: ${parsed.error.issues[0]?.message}`
      });
      continue;
    }
    const r = parsed.data;
    const code = r.stateCode.toUpperCase();
    const state = states.get(code);
    if (!state) {
      skipped.push({ row: i + 2, fullName: r.fullName, reason: `Unknown state code ${code}` });
      continue;
    }
    if (mentorStateCode && code !== mentorStateCode) {
      skipped.push({ row: i + 2, fullName: r.fullName, reason: `You can only import ${mentorStateCode} students` });
      continue;
    }
    const dup = await checkDuplicateStudent({
      fullName: r.fullName,
      dateOfBirth: r.dateOfBirth,
      school: r.school,
      stateId: state.id
    });
    if (dup.isDuplicate) {
      skipped.push({
        row: i + 2,
        fullName: r.fullName,
        reason: `Possible duplicate of ${dup.existingRecord?.participantId}`
      });
      continue;
    }

    try {
      const passwordHash = await bcrypt.hash(generateLoginPassword(), 10);
      const { participantId } = await withNewParticipantId(code, async (participantId, tx) => {
        const user = await tx.user.create({
          data: {
            username: participantId,
            fullName: r.fullName,
            role: 'STUDENT',
            stateId: state.id,
            phone: r.guardianPhone,
            passwordHash
          }
        });
        const student = await tx.student.create({
          data: {
            participantId,
            userId: user.id,
            fullName: r.fullName,
            dateOfBirth: r.dateOfBirth,
            gender: r.gender || 'Not Specified',
            school: r.school,
            studentClass: r.studentClass || 'Class 9',
            stateId: state.id,
            guardianName: r.guardianName || 'Guardian',
            guardianPhone: r.guardianPhone,
            tshirtSize: r.tshirtSize || 'M',
            registrationStatus: 'PRE_REGISTERED',
            idIssued: false
          }
        });
        await tx.project.create({
          data: {
            studentId: student.id,
            title: r.projectTitle,
            category: r.projectCategory || 'General Science',
            guideTeacher: r.guideTeacher || 'Guide Teacher',
            summary: '',
            status: 'Pre-registered'
          }
        });
        return { participantId };
      });
      created.push({ participantId, fullName: r.fullName });
    } catch (e) {
      skipped.push({ row: i + 2, fullName: r.fullName, reason: e?.message || 'Failed' });
    }
  }

  await logAuditEvent({
    userId: req.user.id,
    role: req.user.role,
    action: 'STUDENTS_BULK_IMPORTED',
    record: `${created.length} students`,
    details: { created: created.length, skipped: skipped.length },
    ipAddress: req.ip
  });
  return res.status(201).json({ created, skipped });
}
