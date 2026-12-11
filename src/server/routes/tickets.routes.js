import { Router } from 'express';
import * as tickets from '../controllers/ticket.controller.js';
import { allow, signedIn, ADMINS } from '../middleware/guards.js';

// /api/tickets — helpdesk
const r = Router();
r.get('/', signedIn, tickets.listTickets);
r.post('/', signedIn, tickets.createTicket);
r.get('/:id', signedIn, tickets.getTicketDetails);
r.post('/:id/response', signedIn, tickets.addTicketResponse);
r.patch('/:id/status', allow('HELPDESK', 'STUDENT', ...ADMINS), tickets.updateTicketStatus);
r.post('/:id/escalate', allow('HELPDESK', ...ADMINS), tickets.escalateTicket);
export default r;
