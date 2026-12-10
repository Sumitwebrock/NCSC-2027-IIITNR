import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

const STREAM_TICKET_TTL_SECONDS = 60;
const HEARTBEAT_MS = 25_000;
const MAX_STREAMS_PER_USER = 5;

class RealtimeHub {
  clients = new Map();
  heartbeat;

  constructor() {
    // Comment lines keep proxies (nginx, load balancers) from closing idle streams.
    this.heartbeat = setInterval(() => {
      for (const client of this.clients.values()) this.safeWrite(client, `: ping\n\n`);
    }, HEARTBEAT_MS);
    this.heartbeat.unref();
  }

  /**
   * Short-lived, single-purpose token for EventSource (which cannot send headers),
   * so the real access token never appears in URLs or proxy logs.
   */
  issueStreamTicket(user) {
    return jwt.sign({ sub: user.id, role: user.role, typ: 'sse' }, ENV.JWT_SECRET, {
      expiresIn: STREAM_TICKET_TTL_SECONDS
    });
  }

  handleStream(req, res) {
    const ticket = String(req.query.ticket || '');
    let payload;
    try {
      payload = jwt.verify(ticket, ENV.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired stream ticket' });
    }
    if (payload?.typ !== 'sse' || !payload.sub || !payload.role) {
      return res.status(401).json({ error: 'Invalid stream ticket' });
    }

    // Cap concurrent streams per user (many open tabs) by closing the oldest.
    const mine = [...this.clients.values()].filter((c) => c.userId === payload.sub);
    for (const old of mine.slice(0, Math.max(0, mine.length - MAX_STREAMS_PER_USER + 1))) {
      old.res.end();
      this.clients.delete(old.id);
    }

    const id = crypto.randomUUID();
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no' // tell nginx not to buffer this response
    });
    res.write(`retry: 5000\n`);
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', timestamp: new Date().toISOString() })}\n\n`);

    const client = { id, res, role: payload.role, userId: payload.sub };
    this.clients.set(id, client);
    req.on('close', () => this.clients.delete(id));
  }

  safeWrite(client, data) {
    try {
      client.res.write(data);
    } catch {
      this.clients.delete(client.id);
    }
  }

  frame(event, payload) {
    return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  }

  /**
   * Operational events (check-ins, tickets, attendance) go to staff only.
   * Students never receive other participants' data over the stream.
   */
  broadcast(event, payload) {
    const data = this.frame(event, payload);
    for (const client of this.clients.values()) {
      if (client.role !== 'STUDENT') this.safeWrite(client, data);
    }
  }

  notifyRole(role, event, payload) {
    const data = this.frame(event, payload);
    for (const client of this.clients.values()) {
      if (client.role === role || client.role === 'SUPER_ADMIN' || client.role === 'ADMIN') {
        this.safeWrite(client, data);
      }
    }
  }

  notifyUser(userId, event, payload) {
    const data = this.frame(event, payload);
    for (const client of this.clients.values()) {
      if (client.userId === userId) this.safeWrite(client, data);
    }
  }

  getConnectedCount() {
    return this.clients.size;
  }

  closeAll() {
    for (const client of this.clients.values()) client.res.end();
    this.clients.clear();
  }
}

export const realtimeHub = new RealtimeHub();
