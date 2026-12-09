import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { realtimeHub } from '../realtime/hub.js';
import { notifyInBackground, sendToAudience, sendToUsers } from '../services/push.service.js';

/** Tell whoever raised the ticket about an update (unless they made it themselves). */
async function notifyTicketOwner(ticketId: string, actorId: string, title: string, body: string) {
  const t = await prisma.ticket.findUnique({ where: { id: ticketId }, select: { raisedById: true, raisedBy: { select: { role: true } } } });
  if (!t || t.raisedById === actorId) return;
  await sendToUsers([t.raisedById], {
    title,
    body: body.slice(0, 180),
    url: t.raisedBy.role === 'STUDENT' ? `/student/help/${ticketId}` : '/',
    tag: `ticket-${ticketId}`
  });
}

export async function listTickets(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const { status, category, priority, assignedToMe } = req.query;
    const where: any = {};

    // Role scoping
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findFirst({
        where: {
          OR: [
            { userId: req.user.id },
            { participantId: req.user.username }
          ]
        }
      });
      where.OR = [
        { raisedById: req.user.id },
        { studentId: student?.id || '' }
      ];
    } else if (req.user.role === 'MENTOR') {
      // Mentor sees tickets raised by themselves or students from their state
      where.raisedById = req.user.id;
    } else if (req.user.role === 'JUDGE') {
      where.raisedById = req.user.id;
    }

    if (status && status !== 'ALL') {
      where.status = String(status);
    }

    if (category && category !== 'ALL') {
      where.category = String(category);
    }

    if (priority && priority !== 'ALL') {
      where.priority = String(priority);
    }

    if (assignedToMe === 'true') {
      where.assigneeId = req.user.id;
    }

    const tickets = await prisma.ticket.findMany({
      where,
      include: {
        raisedBy: { select: { id: true, username: true, fullName: true, role: true } },
        assignee: { select: { id: true, username: true, fullName: true } },
        student: { select: { id: true, participantId: true, fullName: true, school: true } },
        events: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const metrics = {
      open: await prisma.ticket.count({ where: { status: 'OPEN' } }),
      inProgress: await prisma.ticket.count({ where: { status: 'IN_PROGRESS' } }),
      escalated: await prisma.ticket.count({ where: { escalatedTo: { not: null }, status: { not: 'CLOSED' } } }),
      resolvedToday: await prisma.ticket.count({ where: { status: 'RESOLVED' } })
    };

    return res.status(200).json({
      metrics,
      tickets
    });
  } catch (error) {
    console.error('listTickets error:', error);
    return res.status(500).json({ error: 'Failed to list tickets' });
  }
}

export async function createTicket(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { category, subject, description, priority, studentId } = req.body;

    if (!category || !subject || !description) {
      return res.status(400).json({ error: 'Category, subject, and description are required' });
    }

    let resolvedStudentId = studentId || null;
    if (!resolvedStudentId && req.user.role === 'STUDENT') {
      const student = await prisma.student.findFirst({
        where: {
          OR: [
            { userId: req.user.id },
            { participantId: req.user.username }
          ]
        }
      });
      resolvedStudentId = student?.id || null;
    }

    // Ticket IDs like TKT-0142. Two tickets created at the same moment can pick the
    // same number, so retry with the next number on a unique-key clash.
    const ticketData = {
      category,
      subject,
      description,
      priority: priority || 'P3_NORMAL',
      status: 'OPEN',
      raisedById: req.user.id,
      studentId: resolvedStudentId,
      assignedToTeam: category.includes('Hostel') ? 'Hostel Warden Desk' : 'General Helpdesk'
    };
    let ticket: Awaited<ReturnType<typeof prisma.ticket.create>> | null = null;
    let next = (await prisma.ticket.count()) + 101;
    for (let attempt = 0; attempt < 8 && !ticket; attempt++, next++) {
      try {
        ticket = await prisma.ticket.create({ data: { id: `TKT-${String(next).padStart(4, '0')}`, ...ticketData } });
      } catch (e: any) {
        if (e?.code !== 'P2002') throw e;
        next += Math.floor(Math.random() * 3);
      }
    }
    if (!ticket) return res.status(503).json({ error: 'Busy, please try again' });

    // Create initial timeline event
    await prisma.ticketEvent.create({
      data: {
        ticketId: ticket.id,
        userId: req.user.id,
        action: 'CREATED',
        message: `Ticket raised with priority ${priority || 'P3_NORMAL'}`
      }
    });

    await logAuditEvent({
      userId: req.user.id,
      role: req.user.role,
      action: 'TICKET_RAISED',
      record: `Ticket: ${ticket.id}`,
      details: { category, priority: ticket.priority },
      ipAddress: req.ip
    });

    const created = ticket;
    notifyInBackground(() => sendToAudience('ROLE:HELPDESK', {
      title: `🆕 ${created.priority.replace('_', ' ')} · ${created.id}`,
      body: created.subject.slice(0, 180),
      url: '/helpdesk/queue',
      tag: `ticket-${created.id}`
    }));

    realtimeHub.broadcast('TICKET_CREATED', {
      id: ticket.id,
      subject: ticket.subject,
      priority: ticket.priority,
      category: ticket.category
    });

    return res.status(201).json(ticket);
  } catch (error) {
    console.error('createTicket error:', error);
    return res.status(500).json({ error: 'Failed to create ticket' });
  }
}

export async function getTicketDetails(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        raisedBy: { select: { id: true, username: true, fullName: true, role: true, phone: true } },
        assignee: { select: { id: true, username: true, fullName: true } },
        student: {
          include: { state: true, project: true }
        },
        events: {
          include: {
            user: { select: { id: true, username: true, fullName: true, role: true } }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    return res.status(200).json(ticket);
  } catch (error) {
    console.error('getTicketDetails error:', error);
    return res.status(500).json({ error: 'Failed to fetch ticket details' });
  }
}

export async function addTicketResponse(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { id } = req.params;
    const { message, status } = req.body;

    if (!message) return res.status(400).json({ error: 'Response message required' });

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    await prisma.ticketEvent.create({
      data: {
        ticketId: id,
        userId: req.user.id,
        action: 'RESPONSE',
        message
      }
    });

    let newStatus = ticket.status;
    if (status) {
      newStatus = status;
    } else if (ticket.status === 'OPEN' && req.user.role === 'HELPDESK') {
      newStatus = 'IN_PROGRESS';
    }

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        status: newStatus,
        assigneeId: ticket.assigneeId || req.user.id
      }
    });

    realtimeHub.broadcast('TICKET_UPDATED', { id, status: newStatus });
    const actorId = req.user.id;
    notifyInBackground(() => notifyTicketOwner(id, actorId, `💬 Reply on ticket ${id}`, String(message)));

    return res.status(200).json(updated);
  } catch (error) {
    console.error('addTicketResponse error:', error);
    return res.status(500).json({ error: 'Failed to add response' });
  }
}

export async function updateTicketStatus(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { id } = req.params;
    const { status, resolutionNote } = req.body;

    if (!status) return res.status(400).json({ error: 'Status required' });

    const ticket = await prisma.ticket.update({
      where: { id },
      data: { status }
    });

    await prisma.ticketEvent.create({
      data: {
        ticketId: id,
        userId: req.user.id,
        action: status,
        message: resolutionNote || `Status updated to ${status}`
      }
    });

    const statusActor = req.user.id;
    const label = String(status).replace(/_/g, ' ').toLowerCase();
    notifyInBackground(() => notifyTicketOwner(id, statusActor, `🎫 Ticket ${id} is now ${label}`, resolutionNote || ticket.subject));

    return res.status(200).json(ticket);
  } catch (error) {
    console.error('updateTicketStatus error:', error);
    return res.status(500).json({ error: 'Failed to update ticket status' });
  }
}

export async function escalateTicket(req: Request, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { id } = req.params;
    const { escalateTo, reason, newPriority } = req.body;

    if (!escalateTo || !reason) {
      return res.status(400).json({ error: 'escalateTo target and reason are mandatory' });
    }

    const ticket = await prisma.ticket.update({
      where: { id },
      data: {
        escalatedTo: escalateTo,
        priority: newPriority || 'P1_CRITICAL',
        status: 'IN_PROGRESS'
      }
    });

    await prisma.ticketEvent.create({
      data: {
        ticketId: id,
        userId: req.user.id,
        action: 'ESCALATED',
        message: `Escalated to ${escalateTo}: ${reason}`
      }
    });

    await logAuditEvent({
      userId: req.user.id,
      role: req.user.role,
      action: 'TICKET_ESCALATED',
      record: `Ticket: ${id}`,
      details: { escalateTo, reason },
      ipAddress: req.ip
    });

    realtimeHub.broadcast('TICKET_ESCALATED', { id, escalateTo, reason });

    return res.status(200).json(ticket);
  } catch (error) {
    console.error('escalateTicket error:', error);
    return res.status(500).json({ error: 'Failed to escalate ticket' });
  }
}
