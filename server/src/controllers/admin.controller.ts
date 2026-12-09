import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { notifyInBackground, sendToAudience, sendToUsers } from '../services/push.service.js';

export async function getOperationsOverview(req: Request, res: Response) {
  try {
    const totalStudents = await prisma.student.count();
    const registered = await prisma.student.count({ where: { registrationStatus: 'REGISTERED' } });
    const checkedIn = await prisma.student.count({ where: { checkedInAt: { not: null } } });
    const openTickets = await prisma.ticket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } });
    const liveAnnouncements = await prisma.announcement.count({ where: { status: 'LIVE' } });
    const evaluationsCompleted = await prisma.evaluation.count({ where: { status: { in: ['SUBMITTED', 'LOCKED'] } } });
    const hostelAllotted = await prisma.student.count({ where: { hostelBlock: { not: null } } });

    // Recent audit logs as activity feed
    const activityFeed = await prisma.auditLog.findMany({
      take: 12,
      orderBy: { timestamp: 'desc' }
    });

    return res.status(200).json({
      metrics: {
        totalStudents,
        registered,
        checkedIn,
        openTickets,
        liveAnnouncements,
        evaluationsCompleted,
        hostelAllotted
      },
      activityFeed
    });
  } catch (error) {
    console.error('getOperationsOverview error:', error);
    return res.status(500).json({ error: 'Failed to fetch operations data' });
  }
}

export async function manageAnnouncements(req: Request, res: Response) {
  try {
    if (req.method === 'GET') {
      const announcements = await prisma.announcement.findMany({
        include: {
          author: { select: { id: true, fullName: true, role: true } },
          _count: { select: { reads: true } }
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json(announcements);
    }

    if (req.method === 'POST') {
      const { title, message, audience, pinned, status } = req.body;
      if (!title || !message) return res.status(400).json({ error: 'Title and message required' });

      const announcement = await prisma.announcement.create({
        data: {
          title,
          message,
          authorId: req.user!.id,
          audience: audience || 'ALL',
          pinned: !!pinned,
          status: status || 'LIVE'
        }
      });

      if (announcement.status === 'LIVE') {
        const aud = announcement.audience;
        notifyInBackground(() => sendToAudience(aud, {
          title: `📢 ${announcement.title}`,
          body: announcement.message.slice(0, 180),
          url: aud === 'STUDENTS' || aud.startsWith('STATE:') ? '/student/announcements' : '/',
          tag: `ann-${announcement.id}`
        }));
      }

      await logAuditEvent({
        userId: req.user?.id,
        role: req.user?.role || 'ADMIN',
        action: 'ANNOUNCEMENT_CREATED',
        record: `Announcement: ${title}`,
        details: { audience },
        ipAddress: req.ip
      });

      return res.status(201).json(announcement);
    }
  } catch (error) {
    console.error('manageAnnouncements error:', error);
    return res.status(500).json({ error: 'Announcement operation failed' });
  }
}

export async function getScheduleSessions(req: Request, res: Response) {
  try {
    const sessions = await prisma.scheduleSession.findMany({
      orderBy: [{ day: 'asc' }, { startTime: 'asc' }]
    });
    return res.status(200).json(sessions);
  } catch (error) {
    console.error('getScheduleSessions error:', error);
    return res.status(500).json({ error: 'Failed to get schedule' });
  }
}

export async function saveScheduleSession(req: Request, res: Response) {
  try {
    const { day, date, startTime, endTime, session, venue, visibleTo } = req.body;
    if (!day || !session || !venue) return res.status(400).json({ error: 'Missing required session fields' });

    const newSession = await prisma.scheduleSession.create({
      data: {
        day: parseInt(String(day), 10),
        date: date || '2026-11-12',
        startTime: startTime || '09:00 AM',
        endTime: endTime || '11:00 AM',
        session,
        venue,
        visibleTo: visibleTo || 'ALL'
      }
    });

    return res.status(201).json(newSession);
  } catch (error) {
    console.error('saveScheduleSession error:', error);
    return res.status(500).json({ error: 'Failed to create schedule session' });
  }
}
