import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { generateQRCodeDataUrl } from '../services/idCardGenerator.service.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';

export async function getStudentProfile(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { userId: req.user.id },
          { participantId: req.user.username }
        ]
      },
      include: {
        state: {
          include: {
            mentor: {
              select: {
                id: true,
                fullName: true,
                phone: true,
                email: true
              }
            }
          }
        },
        project: {
          include: {
            panel: true,
            attachments: true,
            result: true
          }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    return res.status(200).json(student);
  } catch (error) {
    console.error('getStudentProfile error:', error);
    return res.status(500).json({ error: 'Failed to fetch student profile' });
  }
}

export async function updateStudentProfile(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { userId: req.user.id },
          { participantId: req.user.username }
        ]
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    // Guard against modifying locked fields
    const lockedFields = ['school', 'studentClass', 'stateId', 'participantId', 'fullName', 'dateOfBirth'];
    for (const field of lockedFields) {
      if (req.body[field] !== undefined && req.body[field] !== (student as any)[field]) {
        return res.status(403).json({
          error: `Field '${field}' is locked and can only be corrected at the Registration Desk.`
        });
      }
    }

    const { guardianPhone, tshirtSize, accommodation } = req.body;

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: {
        guardianPhone: guardianPhone !== undefined ? guardianPhone : student.guardianPhone,
        tshirtSize: tshirtSize !== undefined ? tshirtSize : student.tshirtSize,
        accommodation: accommodation !== undefined ? accommodation : student.accommodation
      },
      include: {
        state: true,
        project: true
      }
    });

    await logAuditEvent({
      userId: req.user.id,
      role: 'STUDENT',
      action: 'PROFILE_UPDATED',
      record: `Student: ${student.participantId}`,
      details: { updatedFields: ['guardianPhone', 'tshirtSize'] },
      ipAddress: req.ip
    });

    return res.status(200).json({
      message: 'Profile updated successfully',
      student: updated
    });
  } catch (error) {
    console.error('updateStudentProfile error:', error);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
}

export async function getStudentIdCard(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { userId: req.user.id },
          { participantId: req.user.username }
        ]
      },
      include: {
        state: {
          include: { mentor: { select: { id: true, fullName: true, email: true, phone: true } } }
        },
        project: true
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    // Generate QR code data url containing participantId and verify token
    const qrPayload = JSON.stringify({
      participantId: student.participantId,
      token: student.qrToken,
      name: student.fullName,
      state: student.state.code,
      hostel: `${student.hostelBlock || ''} ${student.hostelRoom || ''}`.trim()
    });

    const qrDataUrl = await generateQRCodeDataUrl(qrPayload);

    return res.status(200).json({
      student,
      qrPayload,
      qrDataUrl
    });
  } catch (error) {
    console.error('getStudentIdCard error:', error);
    return res.status(500).json({ error: 'Failed to generate ID card' });
  }
}

export async function getStudentEvaluationStatus(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { userId: req.user.id },
          { participantId: req.user.username }
        ]
      },
      include: {
        project: {
          include: {
            panel: true,
            evaluations: {
              select: {
                id: true,
                status: true,
                submittedAt: true
                // Note: scores are intentionally EXCLUDED here
              }
            },
            result: true
          }
        }
      }
    });

    if (!student || !student.project) {
      return res.status(404).json({ error: 'Student or project record not found' });
    }

    const sysSetting = await prisma.systemSetting.findUnique({
      where: { key: 'results_published' }
    });
    const resultsPublished = sysSetting?.value === 'true';

    // Status Stepper calculation
    let currentStep = 1; // 1: Panel Allocated, 2: Slot Scheduled, 3: Evaluated, 4: Results Published
    if (student.project.panelId) currentStep = 1;
    if (student.project.slotTime) currentStep = 2;

    const isEvaluated = student.project.evaluations.some(e => e.status === 'SUBMITTED' || e.status === 'LOCKED');
    if (isEvaluated) currentStep = 3;

    if (resultsPublished && student.project.result) {
      currentStep = 4;
    }

    return res.status(200).json({
      project: {
        title: student.project.title,
        category: student.project.category,
        slotTime: student.project.slotTime,
        room: student.project.room,
        panelName: student.project.panel?.name || 'To be allocated',
        status: student.project.status
      },
      currentStep,
      isEvaluated,
      resultsPublished,
      result: resultsPublished ? student.project.result : null
    });
  } catch (error) {
    console.error('getStudentEvaluationStatus error:', error);
    return res.status(500).json({ error: 'Failed to fetch evaluation status' });
  }
}
