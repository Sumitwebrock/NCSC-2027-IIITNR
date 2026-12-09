import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { withNewParticipantId, generateLoginPassword } from '../services/idCardGenerator.service.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { notifyInBackground, sendToAudience, sendToUsers } from '../services/push.service.js';

export async function getMentorState(userId: string) {
  // Find state where this user is assigned mentor, or check user.stateId
  const stateByMentor = await prisma.state.findFirst({
    where: { mentorUserId: userId }
  });
  if (stateByMentor) return stateByMentor;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { state: true }
  });

  return user?.state || null;
}

export async function getMyStudents(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const state = await getMentorState(req.user.id);
    if (!state) {
      return res.status(404).json({ error: 'No state assigned to this mentor account' });
    }

    const { q, registrationStatus, checkedIn } = req.query;

    const where: any = {
      stateId: state.id
    };

    if (q) {
      const qStr = String(q).trim();
      where.OR = [
        { fullName: { contains: qStr, mode: 'insensitive' } },
        { participantId: { contains: qStr, mode: 'insensitive' } },
        { school: { contains: qStr, mode: 'insensitive' } },
        { project: { title: { contains: qStr, mode: 'insensitive' } } }
      ];
    }

    if (registrationStatus) {
      where.registrationStatus = String(registrationStatus);
    }

    if (checkedIn === 'true') {
      where.checkedInAt = { not: null };
    } else if (checkedIn === 'false') {
      where.checkedInAt = null;
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        project: {
          include: {
            panel: true,
            evaluations: {
              select: {
                status: true,
                submittedAt: true
              }
            }
          }
        }
      },
      orderBy: { fullName: 'asc' }
    });

    return res.status(200).json({
      state,
      students
    });
  } catch (error) {
    console.error('Mentor getMyStudents error:', error);
    return res.status(500).json({ error: 'Failed to fetch state students' });
  }
}

export async function preRegisterStudent(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const state = await getMentorState(req.user.id);
    if (!state) {
      return res.status(400).json({ error: 'No state assigned to this mentor' });
    }

    const {
      fullName,
      dateOfBirth,
      gender,
      school,
      studentClass,
      guardianName,
      guardianPhone,
      tshirtSize,
      projectTitle,
      projectCategory,
      guideTeacher,
      projectSummary,
      teamSize
    } = req.body;

    if (!fullName || !school || !guardianPhone || !projectTitle) {
      return res.status(400).json({ error: 'Missing required participant or project details' });
    }

    // Random password; the real login slip is issued by the desk at check-in.
    const passwordHash = await bcrypt.hash(generateLoginPassword(), 10);

    const { participantId, student, project } = await withNewParticipantId(state.code, async (participantId, tx) => {

      const studentUser = await tx.user.create({
        data: {
          username: participantId,
          fullName,
          role: 'STUDENT',
          stateId: state.id,
          phone: guardianPhone,
          passwordHash,
          mustChangePassword: false
        }
      });

      const student = await tx.student.create({
        data: {
          participantId,
          userId: studentUser.id,
          fullName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : new Date(2009, 4, 10),
          gender: gender || 'Not Specified',
          school,
          studentClass: studentClass || 'Class 9',
          stateId: state.id,
          guardianName: guardianName || 'Guardian',
          guardianPhone,
          tshirtSize: tshirtSize || 'M',
          registrationStatus: 'PRE_REGISTERED',
          idIssued: false
        }
      });

      const project = await tx.project.create({
        data: {
          studentId: student.id,
          title: projectTitle,
          category: projectCategory || 'General Science',
          guideTeacher: guideTeacher || 'Guide Teacher',
          summary: projectSummary || 'Summary',
          teamSize: teamSize ? parseInt(String(teamSize), 10) : 1,
          status: 'Pre-registered'
        }
      });
      return { participantId, student, project };
    });

    await logAuditEvent({
      userId: req.user.id,
      role: 'MENTOR',
      action: 'PRE_REGISTER_STUDENT',
      record: `Student: ${participantId}`,
      details: { state: state.name, mentor: req.user.username },
      ipAddress: req.ip
    });

    return res.status(201).json({
      message: 'Student pre-registered successfully. Ready for verification at desk.',
      participantId,
      student,
      project
    });
  } catch (error) {
    console.error('Pre-register error:', error);
    return res.status(500).json({ error: 'Failed to pre-register student' });
  }
}

export async function getMentorTracking(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const state = await getMentorState(req.user.id);
    if (!state) return res.status(404).json({ error: 'No state assigned' });

    const totalStudents = await prisma.student.count({ where: { stateId: state.id } });
    const registered = await prisma.student.count({ where: { stateId: state.id, registrationStatus: 'REGISTERED' } });
    const idIssued = await prisma.student.count({ where: { stateId: state.id, idIssued: true } });
    const checkedIn = await prisma.student.count({ where: { stateId: state.id, checkedInAt: { not: null } } });
    const hostelAllotted = await prisma.student.count({ where: { stateId: state.id, hostelBlock: { not: null } } });

    // Students needing attention (e.g. pending registration, ticket open, not checked in)
    const needingAttention = await prisma.student.findMany({
      where: {
        stateId: state.id,
        OR: [
          { registrationStatus: 'PENDING' },
          { registrationStatus: 'PRE_REGISTERED' },
          { checkedInAt: null }
        ]
      },
      take: 10,
      include: { project: true }
    });

    return res.status(200).json({
      state,
      metrics: {
        totalStudents,
        registered,
        idIssued,
        checkedIn,
        hostelAllotted
      },
      needingAttention
    });
  } catch (error) {
    console.error('Mentor tracking error:', error);
    return res.status(500).json({ error: 'Failed to load mentor tracking' });
  }
}

export async function postStateAnnouncement(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const state = await getMentorState(req.user.id);
    if (!state) return res.status(404).json({ error: 'No state assigned' });

    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: 'Title and message are required' });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        message,
        authorId: req.user.id,
        audience: `STATE:${state.code}`,
        status: 'LIVE'
      }
    });

    notifyInBackground(() => sendToAudience(`STATE:${state.code}`, {
      title: `📢 ${title}`,
      body: String(message).slice(0, 180),
      url: '/student/announcements',
      tag: `ann-${announcement.id}`
    }));

    await logAuditEvent({
      userId: req.user.id,
      role: 'MENTOR',
      action: 'STATE_ANNOUNCEMENT_POSTED',
      record: `Announcement: ${title}`,
      details: { state: state.name },
      ipAddress: req.ip
    });

    return res.status(201).json(announcement);
  } catch (error) {
    console.error('Mentor announcement error:', error);
    return res.status(500).json({ error: 'Failed to post announcement' });
  }
}
