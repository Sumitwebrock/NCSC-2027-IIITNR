import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { checkDuplicateStudent } from '../services/duplicateCheck.service.js';
import { withNewParticipantId, generateLoginPassword, generateQRCodeDataUrl } from '../services/idCardGenerator.service.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { realtimeHub } from '../realtime/hub.js';

export async function searchParticipants(req: Request, res: Response) {
  try {
    const q = (req.query.q as string || '').trim();
    const stateId = req.query.stateId as string;
    const status = req.query.status as string;

    const where: any = {};

    if (q) {
      where.OR = [
        { participantId: { contains: q, mode: 'insensitive' } },
        { fullName: { contains: q, mode: 'insensitive' } },
        { school: { contains: q, mode: 'insensitive' } },
        { project: { title: { contains: q, mode: 'insensitive' } } }
      ];
    }

    if (stateId) {
      where.stateId = stateId;
    }

    if (status) {
      where.registrationStatus = status;
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        state: true,
        project: {
          include: {
            panel: true
          }
        }
      },
      take: 100,
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json(students);
  } catch (error) {
    console.error('Search error:', error);
    return res.status(500).json({ error: 'Failed to search participants' });
  }
}

export async function checkDuplicate(req: Request, res: Response) {
  try {
    const { fullName, dateOfBirth, school, stateId } = req.body;
    if (!fullName || !dateOfBirth || !school || !stateId) {
      return res.status(400).json({ error: 'fullName, dateOfBirth, school, and stateId are required' });
    }

    const result = await checkDuplicateStudent({
      fullName,
      dateOfBirth,
      school,
      stateId
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('Duplicate check error:', error);
    return res.status(500).json({ error: 'Failed to check duplicate' });
  }
}

export async function registerNewStudent(req: Request, res: Response) {
  try {
    const {
      fullName,
      dateOfBirth,
      gender,
      school,
      studentClass,
      stateId,
      guardianName,
      guardianPhone,
      tshirtSize,
      hostelBlock,
      hostelRoom,
      accommodation,
      projectTitle,
      projectCategory,
      guideTeacher,
      projectSummary,
      teamSize,
      saveAsPending
    } = req.body;

    if (!fullName || !school || !stateId || !guardianPhone) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const state = await prisma.state.findUnique({ where: { id: stateId } });
    if (!state) {
      return res.status(400).json({ error: 'Invalid state selected' });
    }

    const regStatus = saveAsPending ? 'PENDING' : 'REGISTERED';
    // Random password; the student's login slip is printed at check-in.
    const passwordHash = await bcrypt.hash(generateLoginPassword(), 10);

    const { participantId, student } = await withNewParticipantId(state.code, async (participantId, tx) => {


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
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : new Date(2009, 5, 15),
          gender: gender || 'Not Specified',
          school,
          studentClass: studentClass || 'Class 9',
          stateId: state.id,
          guardianName: guardianName || 'Guardian',
          guardianPhone,
          tshirtSize: tshirtSize || 'M',
          hostelBlock: hostelBlock || 'Mahanadi Boys Hostel',
          hostelRoom: hostelRoom || 'Room 101',
          accommodation: accommodation || '',
          registrationStatus: regStatus,
          idIssued: !saveAsPending
        }
      });

      // Create Project
      if (projectTitle) {
        await tx.project.create({
          data: {
            studentId: student.id,
            title: projectTitle,
            category: projectCategory || 'General Science',
            guideTeacher: guideTeacher || 'Guide Teacher',
            summary: projectSummary || 'Project Summary',
            teamSize: teamSize ? parseInt(String(teamSize), 10) : 1,
            status: 'Pending Check-in'
          }
        });
      }
      return { participantId, student };
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'REG_DESK',
      action: 'STUDENT_REGISTERED',
      record: `Student: ${participantId}`,
      details: { fullName, state: state.name, status: regStatus },
      ipAddress: req.ip
    });

    realtimeHub.broadcast('PARTICIPANT_REGISTERED', {
      participantId,
      fullName,
      state: state.name,
      status: regStatus
    });

    return res.status(201).json({
      message: 'Participant registered successfully',
      participantId,
      student
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Failed to complete registration' });
  }
}

/** Sets a fresh random password if the student has never signed in, and returns it once. */
async function issueLoginIfNeverUsed(userId: string | null) {
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { username: true, lastLogin: true } });
  if (!user || user.lastLogin) return null;
  const password = generateLoginPassword();
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(password, 10), failedLoginAttempts: 0, lockedUntil: null }
  });
  return { username: user.username, password };
}

/** Desk / Admin: reprint a lost login slip (always sets a new password). */
export async function reissueStudentLogin(req: Request, res: Response) {
  try {
    const participantId = String(req.body?.participantId || '').trim();
    const student = await prisma.student.findUnique({ where: { participantId }, select: { userId: true, participantId: true } });
    if (!student?.userId) return res.status(404).json({ error: 'Participant not found' });

    const password = generateLoginPassword();
    await prisma.user.update({
      where: { id: student.userId },
      data: { passwordHash: await bcrypt.hash(password, 10), failedLoginAttempts: 0, lockedUntil: null, status: 'ACTIVE' }
    });
    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'REG_DESK',
      action: 'STUDENT_LOGIN_REISSUED',
      record: `Student: ${participantId}`,
      details: { by: req.user?.username },
      ipAddress: req.ip
    });
    return res.json({ loginSlip: { username: student.participantId, password } });
  } catch (error) {
    console.error('reissueStudentLogin error:', error);
    return res.status(500).json({ error: 'Failed to reissue login' });
  }
}

export async function checkInParticipant(req: Request, res: Response) {
  try {
    const { qrToken, participantId } = req.body;
    if (!qrToken && !participantId) {
      return res.status(400).json({ error: 'Either QR token or Participant ID is required' });
    }

    const student = await prisma.student.findFirst({
      where: qrToken ? { qrToken } : { participantId: participantId.trim() },
      include: {
        state: true,
        project: {
          include: { panel: true }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Participant record not found' });
    }

    if (student.checkedInAt) {
      return res.status(200).json({
        alreadyCheckedIn: true,
        message: `Student was already checked in at ${student.checkedInAt.toLocaleTimeString()} by ${student.checkedInBy || 'Desk'}`,
        student
      });
    }

    const updatedStudent = await prisma.student.update({
      where: { id: student.id },
      data: {
        checkedInAt: new Date(),
        checkedInBy: req.user?.username || 'regdesk.01',
        registrationStatus: 'REGISTERED',
        idIssued: true
      },
      include: {
        state: true,
        project: {
          include: { panel: true }
        }
      }
    });

    // Update project status
    if (student.project) {
      await prisma.project.update({
        where: { id: student.project.id },
        data: { status: 'Ready for Evaluation' }
      });
    }

    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'REG_DESK',
      action: 'CHECK_IN',
      record: `Student: ${student.participantId}`,
      details: { desk: req.user?.username, time: new Date().toISOString() },
      ipAddress: req.ip
    });

    // Broadcast live check-in event to update counters in real-time
    realtimeHub.broadcast('CHECK_IN_EVENT', {
      participantId: student.participantId,
      fullName: student.fullName,
      state: student.state.name,
      checkedInAt: new Date().toISOString()
    });

    // First check-in: issue the student's portal login (printed / handed as a slip).
    const loginSlip = await issueLoginIfNeverUsed(student.userId);

    return res.status(200).json({
      message: 'Participant checked in successfully',
      student: updatedStudent,
      loginSlip
    });
  } catch (error) {
    console.error('Check-in error:', error);
    return res.status(500).json({ error: 'Failed to process check-in' });
  }
}

export async function submitCorrection(req: Request, res: Response) {
  try {
    const { studentId, field, currentValue, correctedValue, reason } = req.body;
    if (!studentId || !field || !correctedValue || !reason) {
      return res.status(400).json({ error: 'Missing required correction fields' });
    }

    const isSensitive = (field === 'dateOfBirth' || field === 'school' || field === 'stateId');
    const status = isSensitive ? 'PENDING' : 'DONE';

    const correction = await prisma.correction.create({
      data: {
        studentId,
        field,
        currentValue: String(currentValue || ''),
        correctedValue: String(correctedValue),
        reason,
        status,
        byUserId: req.user!.id
      }
    });

    // If not sensitive, apply right away
    if (!isSensitive) {
      await prisma.student.update({
        where: { id: studentId },
        data: {
          [field]: correctedValue
        }
      });
    }

    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'REG_DESK',
      action: 'CORRECTION_LOGGED',
      record: `Student ID: ${studentId}`,
      details: { field, correctedValue, isSensitive, status },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: isSensitive
        ? 'Sensitive field correction submitted. Pending Admin approval.'
        : 'Correction applied successfully.',
      correction
    });
  } catch (error) {
    console.error('Correction error:', error);
    return res.status(500).json({ error: 'Failed to record correction' });
  }
}

export async function getRegistrationStatistics(req: Request, res: Response) {
  try {
    const totalStudents = await prisma.student.count();
    const registered = await prisma.student.count({ where: { registrationStatus: 'REGISTERED' } });
    const checkedIn = await prisma.student.count({ where: { checkedInAt: { not: null } } });
    const pendingVerification = await prisma.student.count({ where: { registrationStatus: 'PENDING' } });
    const preRegistered = await prisma.student.count({ where: { registrationStatus: 'PRE_REGISTERED' } });

    // States breakdown (top 6)
    const states = await prisma.state.findMany({
      include: {
        _count: {
          select: { students: true }
        },
        students: {
          where: { checkedInAt: { not: null } },
          select: { id: true }
        }
      },
      orderBy: {
        students: { _count: 'desc' }
      },
      take: 6
    });

    const topStates = states.map(s => ({
      name: s.name,
      code: s.code,
      total: s._count.students,
      checkedIn: s.students.length
    }));

    // Simulated arrivals by hour
    const arrivalsByHour = [
      { hour: '08:00 AM', count: 42 },
      { hour: '09:00 AM', count: 85 },
      { hour: '10:00 AM', count: 120 },
      { hour: '11:00 AM', count: 98 },
      { hour: '12:00 PM', count: 64 },
      { hour: '01:00 PM', count: 32 },
      { hour: '02:00 PM', count: 54 },
      { hour: '03:00 PM', count: 41 }
    ];

    return res.status(200).json({
      totalStudents,
      registered,
      checkedIn,
      pendingVerification,
      preRegistered,
      topStates,
      arrivalsByHour
    });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
}
