import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { generateQRCodeDataUrl } from '../services/idCardGenerator.service.js';
import { notifyInBackground, sendToAudience } from '../services/push.service.js';

export async function listEvents(req, res) {
  try {
    const events = await prisma.event.findMany({
      where: {
        status: req.user?.role === 'SUPER_ADMIN' || req.user?.role === 'ADMIN' ? undefined : 'PUBLISHED'
      },
      include: {
        registrations: {
          select: {
            id: true,
            studentId: true,
            status: true,
            attendedAt: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });

    // Check if user is a student to attach registration status
    let studentId = null;
    if (req.user?.role === 'STUDENT') {
      const student = await prisma.student.findFirst({
        where: {
          OR: [{ userId: req.user.id }, { participantId: req.user.username }]
        }
      });
      studentId = student?.id || null;
    }

    const payload = events.map((ev) => {
      const registeredCount = ev.registrations.filter(
        (r) => r.status === 'REGISTERED' || r.status === 'ATTENDED'
      ).length;
      const waitlistCount = ev.registrations.filter((r) => r.status === 'WAITLISTED').length;
      const myReg = studentId ? ev.registrations.find((r) => r.studentId === studentId) : null;

      return {
        ...ev,
        registeredCount,
        waitlistCount,
        seatsLeft: Math.max(0, ev.seats - registeredCount),
        isFull: registeredCount >= ev.seats,
        myRegistrationStatus: myReg ? myReg.status : null
      };
    });

    return res.status(200).json(payload);
  } catch (error) {
    console.error('listEvents error:', error);
    return res.status(500).json({ error: 'Failed to list events' });
  }
}

export async function registerForEvent(req, res) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { id } = req.params;

    const student = await prisma.student.findFirst({
      where: {
        OR: [{ userId: req.user.id }, { participantId: req.user.username }]
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    const event = await prisma.event.findUnique({
      where: { id },
      include: { registrations: true }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (new Date() > new Date(event.registrationCloses)) {
      return res.status(400).json({ error: 'Registrations for this workshop are now closed.' });
    }

    // Check if already registered
    const existing = event.registrations.find((r) => r.studentId === student.id);
    if (existing) {
      return res.status(400).json({
        error: `Already ${existing.status.toLowerCase()} for this event`
      });
    }

    const currentCount = event.registrations.filter((r) => r.status === 'REGISTERED').length;
    const isFull = currentCount >= event.seats;

    if (isFull && !event.allowWaitlist) {
      return res.status(400).json({ error: 'Workshop is full and waitlist is not enabled.' });
    }

    const regStatus = isFull ? 'WAITLISTED' : 'REGISTERED';

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: event.id,
        studentId: student.id,
        status: regStatus
      }
    });

    await logAuditEvent({
      userId: req.user.id,
      role: 'STUDENT',
      action: 'WORKSHOP_REGISTERED',
      record: `Event: ${event.title}`,
      details: { status: regStatus, student: student.participantId },
      ipAddress: req.ip
    });

    return res.status(201).json({
      message: isFull ? 'Event is at capacity. Added to waitlist.' : 'Successfully registered for workshop!',
      registration
    });
  } catch (error) {
    console.error('registerForEvent error:', error);
    return res.status(500).json({ error: 'Failed to register for event' });
  }
}

export async function cancelEventRegistration(req, res) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { id } = req.params;

    const student = await prisma.student.findFirst({
      where: {
        OR: [{ userId: req.user.id }, { participantId: req.user.username }]
      }
    });

    if (!student) return res.status(404).json({ error: 'Student not found' });

    const registration = await prisma.eventRegistration.findUnique({
      where: {
        eventId_studentId: {
          eventId: id,
          studentId: student.id
        }
      }
    });

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    await prisma.eventRegistration.delete({
      where: { id: registration.id }
    });

    // Auto-promote first waitlisted student
    const nextWaitlisted = await prisma.eventRegistration.findFirst({
      where: { eventId: id, status: 'WAITLISTED' },
      orderBy: { createdAt: 'asc' }
    });

    if (nextWaitlisted) {
      await prisma.eventRegistration.update({
        where: { id: nextWaitlisted.id },
        data: { status: 'REGISTERED' }
      });
    }

    return res.status(200).json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    console.error('cancelEventRegistration error:', error);
    return res.status(500).json({ error: 'Failed to cancel registration' });
  }
}

export async function getEventPass(req, res) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { id } = req.params;

    const student = await prisma.student.findFirst({
      where: {
        OR: [{ userId: req.user.id }, { participantId: req.user.username }]
      }
    });

    if (!student) return res.status(404).json({ error: 'Student not found' });

    const registration = await prisma.eventRegistration.findUnique({
      where: {
        eventId_studentId: {
          eventId: id,
          studentId: student.id
        }
      },
      include: { event: true }
    });

    if (!registration) {
      return res.status(404).json({ error: 'You are not registered for this event' });
    }

    const qrPayload = JSON.stringify({
      passType: 'EVENT_ENTRY',
      eventId: registration.eventId,
      token: registration.qrToken,
      participantId: student.participantId,
      eventTitle: registration.event.title
    });

    const qrDataUrl = await generateQRCodeDataUrl(qrPayload);

    return res.status(200).json({
      registration,
      student,
      qrDataUrl
    });
  } catch (error) {
    console.error('getEventPass error:', error);
    return res.status(500).json({ error: 'Failed to generate pass' });
  }
}

export async function checkInEventEntry(req, res) {
  try {
    const { passToken } = req.body;
    if (!passToken) return res.status(400).json({ error: 'Pass token required' });

    const reg = await prisma.eventRegistration.findUnique({
      where: { qrToken: passToken },
      include: { event: true, student: true }
    });

    if (!reg) return res.status(404).json({ error: 'Invalid or unrecognized event pass' });

    if (reg.attendedAt) {
      return res.status(200).json({
        alreadyScanned: true,
        message: `Pass was already scanned at ${reg.attendedAt.toLocaleTimeString()}`,
        registration: reg
      });
    }

    const updated = await prisma.eventRegistration.update({
      where: { id: reg.id },
      data: {
        status: 'ATTENDED',
        attendedAt: new Date()
      },
      include: { event: true, student: true }
    });

    return res.status(200).json({
      message: 'Event attendance verified successfully',
      registration: updated
    });
  } catch (error) {
    console.error('checkInEventEntry error:', error);
    return res.status(500).json({ error: 'Failed to verify pass' });
  }
}

export async function createEvent(req, res) {
  try {
    const {
      title,
      type,
      description,
      resourcePerson,
      date,
      startTime,
      endTime,
      venue,
      seats,
      registrationCloses,
      openTo,
      allowWaitlist,
      notifyOnPublish,
      status
    } = req.body;

    if (!title || !resourcePerson || !venue) {
      return res.status(400).json({ error: 'Title, resource person, and venue are required' });
    }

    const eventDate = date || new Date().toISOString().slice(0, 10);
    const eventStart = startTime || '11:00';
    // Without an explicit close time, registration stays open until the event starts
    // (times are entered in India time, IST = UTC+05:30).
    let closes = registrationCloses ? new Date(registrationCloses) : new Date(`${eventDate}T${eventStart}:00+05:30`);
    if (Number.isNaN(closes.getTime())) closes = new Date(`${eventDate}T23:59:00+05:30`);

    const event = await prisma.event.create({
      data: {
        title,
        type: type || 'WORKSHOP',
        description: description || '',
        resourcePerson,
        date: eventDate,
        startTime: eventStart,
        endTime: endTime || '13:00',
        venue,
        seats: parseInt(String(seats || 40), 10),
        registrationCloses: closes,
        openTo: openTo || 'ALL',
        allowWaitlist: allowWaitlist !== undefined ? !!allowWaitlist : true,
        notifyOnPublish: notifyOnPublish !== undefined ? !!notifyOnPublish : true,
        status: status || 'PUBLISHED'
      }
    });

    await logAuditEvent({
      userId: req.user?.id,
      role: req.user?.role || 'SUPER_ADMIN',
      action: status === 'PUBLISHED' ? 'Event published' : 'Event drafted',
      record: title,
      details: `${event.seats} seats`,
      ipAddress: req.ip
    });

    if (event.status === 'PUBLISHED' && event.notifyOnPublish) {
      notifyInBackground(() =>
        sendToAudience('STUDENTS', {
          title: `🧪 New ${event.type.toLowerCase()}: ${event.title}`,
          body: `${event.date} · ${event.startTime} · ${event.venue}. ${event.seats} seats. Tap to register.`,
          url: `/student/workshops/${event.id}`,
          tag: `event-${event.id}`
        })
      );
    }

    return res.status(201).json(event);
  } catch (error) {
    console.error('createEvent error:', error);
    return res.status(500).json({ error: 'Failed to create event' });
  }
}

export async function getEventRegistrations(req, res) {
  try {
    const { id } = req.params;
    const registrations = await prisma.eventRegistration.findMany({
      where: { eventId: id },
      include: {
        student: {
          include: { state: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });
    return res.status(200).json(registrations);
  } catch (error) {
    console.error('getEventRegistrations error:', error);
    return res.status(500).json({ error: 'Failed to load registrations' });
  }
}
