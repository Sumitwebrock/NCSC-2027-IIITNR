import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { realtimeHub } from '../realtime/hub.js';

export async function getVolunteerOverview(req: Request, res: Response) {
  try {
    const events = await prisma.event.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        registrations: {
          select: {
            id: true,
            status: true,
            attendedAt: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });

    const formattedEvents = events.map((ev) => {
      const registeredCount = ev.registrations.filter(
        (r) => r.status === 'REGISTERED' || r.status === 'ATTENDED'
      ).length;
      const attendedCount = ev.registrations.filter((r) => r.attendedAt !== null).length;

      return {
        id: ev.id,
        title: ev.title,
        type: ev.type,
        date: ev.date,
        startTime: ev.startTime,
        endTime: ev.endTime,
        venue: ev.venue,
        seats: ev.seats,
        registeredCount,
        attendedCount
      };
    });

    const recentScans = await prisma.auditLog.findMany({
      where: {
        action: { in: ['EVENT_ENTRY_VERIFIED', 'PARTICIPANT_QR_VERIFIED'] }
      },
      orderBy: { timestamp: 'desc' },
      take: 15
    });

    return res.status(200).json({
      events: formattedEvents,
      recentScans
    });
  } catch (error) {
    console.error('getVolunteerOverview error:', error);
    return res.status(500).json({ error: 'Failed to load volunteer dashboard' });
  }
}

export async function verifyParticipantQR(req: Request, res: Response) {
  try {
    const { code } = req.body;
    if (!code || !String(code).trim()) {
      return res.status(400).json({ error: 'QR code data or Participant ID is required' });
    }

    let participantId = String(code).trim();
    let qrToken = '';
    let passType = 'ID_CARD';
    let passEventId = '';

    try {
      const parsed = JSON.parse(participantId);
      if (parsed.passType === 'EVENT_ENTRY') {
        passType = 'EVENT_ENTRY';
        qrToken = parsed.token || '';
        passEventId = parsed.eventId || '';
        participantId = parsed.participantId || '';
      } else {
        participantId = parsed.participantId || participantId;
        qrToken = parsed.token || '';
      }
    } catch (e) {
      // Plain text Participant ID or token
    }

    // If it's an Event Pass QR, verify the event registration directly
    if (passType === 'EVENT_ENTRY' && qrToken) {
      const reg = await prisma.eventRegistration.findUnique({
        where: { qrToken },
        include: {
          event: true,
          student: {
            include: { state: true }
          }
        }
      });

      if (!reg) {
        return res.status(404).json({ error: 'Invalid or unrecognized Event Pass QR.' });
      }

      if (reg.status === 'WAITLISTED' || reg.status === 'CANCELLED') {
        return res.status(400).json({
          error: `Entry denied: Student registration status is ${reg.status}.`
        });
      }

      if (reg.attendedAt) {
        return res.status(200).json({
          scanType: 'EVENT_ENTRY',
          alreadyScanned: true,
          message: `Already checked in for "${reg.event.title}" at ${reg.attendedAt.toLocaleTimeString()}`,
          registration: reg,
          student: reg.student
        });
      }

      const updatedReg = await prisma.eventRegistration.update({
        where: { id: reg.id },
        data: {
          status: 'ATTENDED',
          attendedAt: new Date()
        },
        include: {
          event: true,
          student: {
            include: { state: true }
          }
        }
      });

      await logAuditEvent({
        userId: req.user?.id,
        role: req.user?.role || 'VOLUNTEER',
        action: 'EVENT_ENTRY_VERIFIED',
        record: `${reg.student.participantId} · ${reg.event.title}`,
        details: { verifiedBy: req.user?.username, venue: reg.event.venue },
        ipAddress: req.ip
      });

      realtimeHub.broadcast('EVENT_ATTENDANCE', {
        eventId: reg.eventId,
        participantId: reg.student.participantId,
        fullName: reg.student.fullName
      });

      return res.status(200).json({
        scanType: 'EVENT_ENTRY',
        alreadyScanned: false,
        message: `Entry approved for "${reg.event.title}"!`,
        registration: updatedReg,
        student: updatedReg.student
      });
    }

    // Otherwise verify Participant ID Card QR or manual Participant ID
    const student = await prisma.student.findFirst({
      where: qrToken
        ? { OR: [{ qrToken }, { participantId: participantId.toUpperCase() }] }
        : { OR: [{ participantId: participantId.toUpperCase() }, { qrToken: participantId }] },
      include: {
        state: true,
        project: {
          include: { panel: true }
        },
        eventRegistrations: {
          include: { event: true }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: `No participant found for "${participantId}"` });
    }

    // Verify token match if QR token was embedded
    if (qrToken && student.qrToken !== qrToken) {
      return res.status(403).json({ error: 'QR security token mismatch! Invalid ID card.' });
    }

    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'VOLUNTEER',
      action: 'PARTICIPANT_QR_VERIFIED',
      record: `Student: ${student.participantId}`,
      details: { verifiedBy: req.user?.username, checkedIn: !!student.checkedInAt },
      ipAddress: req.ip
    });

    return res.status(200).json({
      scanType: 'ID_CARD',
      message: `Valid Participant: ${student.fullName} (${student.participantId})`,
      student
    });
  } catch (error) {
    console.error('verifyParticipantQR error:', error);
    return res.status(500).json({ error: 'Failed to verify QR code' });
  }
}

export async function checkInEventEntryManualOrQR(req: Request, res: Response) {
  try {
    const { eventId, passToken, participantId } = req.body;

    let reg = null;
    if (passToken) {
      // Check if JSON string
      let token = String(passToken).trim();
      try {
        const parsed = JSON.parse(token);
        if (parsed.token) token = parsed.token;
      } catch (e) {}

      reg = await prisma.eventRegistration.findUnique({
        where: { qrToken: token },
        include: { event: true, student: { include: { state: true } } }
      });
    } else if (eventId && participantId) {
      const student = await prisma.student.findUnique({
        where: { participantId: String(participantId).trim().toUpperCase() }
      });
      if (!student) {
        return res.status(404).json({ error: `Participant "${participantId}" not found.` });
      }
      reg = await prisma.eventRegistration.findUnique({
        where: {
          eventId_studentId: {
            eventId: String(eventId),
            studentId: student.id
          }
        },
        include: { event: true, student: { include: { state: true } } }
      });
    }

    if (!reg) {
      return res.status(404).json({
        error: 'Student is not registered for this event (or invalid pass token).'
      });
    }

    if (eventId && reg.eventId !== eventId) {
      return res.status(400).json({
        error: `Wrong event pass! This pass is for "${reg.event.title}", not the selected event.`
      });
    }

    if (reg.status === 'WAITLISTED' || reg.status === 'CANCELLED') {
      return res.status(400).json({
        error: `Cannot admit: Student status is ${reg.status}.`
      });
    }

    if (reg.attendedAt) {
      return res.status(200).json({
        alreadyScanned: true,
        message: `Already checked in at ${reg.attendedAt.toLocaleTimeString()}`,
        registration: reg
      });
    }

    const updated = await prisma.eventRegistration.update({
      where: { id: reg.id },
      data: {
        status: 'ATTENDED',
        attendedAt: new Date()
      },
      include: { event: true, student: { include: { state: true } } }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'VOLUNTEER',
      action: 'EVENT_ENTRY_VERIFIED',
      record: `${reg.student.participantId} · ${reg.event.title}`,
      details: { verifiedBy: req.user?.username },
      ipAddress: req.ip
    });

    realtimeHub.broadcast('EVENT_ATTENDANCE', {
      eventId: reg.eventId,
      participantId: reg.student.participantId,
      fullName: reg.student.fullName
    });

    return res.status(200).json({
      alreadyScanned: false,
      message: `Entry verified for ${reg.student.fullName} (${reg.student.participantId})`,
      registration: updated
    });
  } catch (error) {
    console.error('checkInEventEntryManualOrQR error:', error);
    return res.status(500).json({ error: 'Failed to process event entry check-in' });
  }
}
