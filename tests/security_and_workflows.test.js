import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../src/server/config/prisma.js';

// Test against live express server or directly via controllers / HTTP
import express from 'express';
import cors from 'cors';
import { authenticateToken } from '../src/server/middleware/auth.middleware.js';
import { requireRole } from '../src/server/middleware/rbac.middleware.js';
import * as authCtrl from '../src/server/controllers/auth.controller.js';
import * as regCtrl from '../src/server/controllers/registration.controller.js';
import * as mentorCtrl from '../src/server/controllers/mentor.controller.js';
import * as studentCtrl from '../src/server/controllers/student.controller.js';
import * as evalCtrl from '../src/server/controllers/evaluation.controller.js';
import * as ticketCtrl from '../src/server/controllers/ticket.controller.js';
import * as superadminCtrl from '../src/server/controllers/superadmin.controller.js';
import * as volunteerCtrl from '../src/server/controllers/volunteer.controller.js';

let server;
const BASE_URL = 'http://localhost:5099';

function createTestApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.post('/api/auth/login', authCtrl.login);
  app.get(
    '/api/mentor/students',
    authenticateToken,
    requireRole('MENTOR', 'ADMIN', 'SUPER_ADMIN'),
    mentorCtrl.getMyStudents
  );
  app.get('/api/students/me', authenticateToken, requireRole('STUDENT'), studentCtrl.getStudentProfile);
  app.patch('/api/students/me/profile', authenticateToken, requireRole('STUDENT'), studentCtrl.updateStudentProfile);
  app.get(
    '/api/students/me/evaluation',
    authenticateToken,
    requireRole('STUDENT'),
    studentCtrl.getStudentEvaluationStatus
  );
  app.get(
    '/api/evaluation/projects',
    authenticateToken,
    requireRole('JUDGE', 'ADMIN', 'SUPER_ADMIN'),
    evalCtrl.getAssignedProjects
  );
  app.get(
    '/api/evaluation/projects/:id',
    authenticateToken,
    requireRole('JUDGE', 'ADMIN', 'SUPER_ADMIN'),
    evalCtrl.getProjectDetails
  );
  app.post('/api/registration/verify-duplicate', authenticateToken, regCtrl.checkDuplicate);
  app.get(
    '/api/superadmin/overview',
    authenticateToken,
    requireRole('SUPER_ADMIN'),
    superadminCtrl.getSuperAdminOverview
  );
  app.post(
    '/api/volunteer/verify-qr',
    authenticateToken,
    requireRole('VOLUNTEER', 'REG_DESK', 'ADMIN', 'SUPER_ADMIN'),
    volunteerCtrl.verifyParticipantQR
  );
  app.post('/api/tickets', authenticateToken, ticketCtrl.createTicket);
  return app;
}

async function loginAs(username, totpToken) {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: 'ncsc@2026', totpToken })
  });
  return res.json();
}

describe('NCSC Digital Platform — Security, RBAC & Workflow Integration Tests', () => {
  beforeAll(async () => {
    const app = createTestApp();
    await new Promise((resolve) => {
      server = app.listen(5099, () => resolve());
    });
  });

  afterAll(async () => {
    if (server) server.close();
    await prisma.$disconnect();
  });

  it('1. Allows Super Admin login with 2FA TOTP and enforces RBAC on Super Admin routes', async () => {
    const res = await loginAs('superadmin', '123456');
    expect(res.accessToken).toBeDefined();
    expect(res.user.role).toBe('SUPER_ADMIN');

    const overviewRes = await fetch(`${BASE_URL}/api/superadmin/overview`, {
      headers: { Authorization: `Bearer ${res.accessToken}` }
    });
    expect(overviewRes.status).toBe(200);
    const data = await overviewRes.json();
    expect(data.metrics.totalStudents).toBeGreaterThan(10);
  });

  it('2. Negative RBAC: State Mentor CANNOT access Super Admin endpoints (403 Forbidden)', async () => {
    const mentorAuth = await loginAs('mentor.odisha');
    expect(mentorAuth.user.role).toBe('MENTOR');

    const forbiddenRes = await fetch(`${BASE_URL}/api/superadmin/overview`, {
      headers: { Authorization: `Bearer ${mentorAuth.accessToken}` }
    });
    expect(forbiddenRes.status).toBe(403);
  });

  it('3. State Scoping: Odisha Mentor ONLY sees Odisha students, NEVER Chhattisgarh students', async () => {
    const mentorAuth = await loginAs('mentor.odisha');
    const res = await fetch(`${BASE_URL}/api/mentor/students`, {
      headers: { Authorization: `Bearer ${mentorAuth.accessToken}` }
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.state.code).toBe('OD');
    expect(data.students.length).toBeGreaterThan(0);

    // Verify zero students from other states leaked
    const nonOdisha = data.students.filter((s) => s.stateId !== data.state.id);
    expect(nonOdisha.length).toBe(0);
  });

  it('4. Judge Panel Isolation: Panel B Judge CANNOT access Panel A project details (403 Forbidden)', async () => {
    const judgeAuth = await loginAs('judge.panelb.01');
    expect(judgeAuth.user.role).toBe('JUDGE');

    // Find a project belonging to Panel A
    const panelA = await prisma.panel.findFirst({ where: { id: 'panel-a' } });
    const panelAProject = await prisma.project.findFirst({ where: { panelId: panelA.id } });

    const res = await fetch(`${BASE_URL}/api/evaluation/projects/${panelAProject.id}`, {
      headers: { Authorization: `Bearer ${judgeAuth.accessToken}` }
    });
    expect(res.status).toBe(403);
  });

  it('5. Student Confidentiality: Locked institutional fields cannot be modified by Student (403 Forbidden)', async () => {
    const studentAuth = await loginAs('NCSC-CG-0142');
    expect(studentAuth.user.role).toBe('STUDENT');

    const res = await fetch(`${BASE_URL}/api/students/me/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAuth.accessToken}`
      },
      body: JSON.stringify({ school: 'Hacked School Name' })
    });
    expect(res.status).toBe(403);
  });

  it('6. Score Confidentiality: Student evaluation endpoint hides scores prior to Super Admin approval', async () => {
    // Ensure results_published is false
    await prisma.systemSetting.upsert({
      where: { key: 'results_published' },
      update: { value: 'false' },
      create: { key: 'results_published', value: 'false' }
    });

    const studentAuth = await loginAs('NCSC-CG-0142');
    const res = await fetch(`${BASE_URL}/api/students/me/evaluation`, {
      headers: { Authorization: `Bearer ${studentAuth.accessToken}` }
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.resultsPublished).toBe(false);
    expect(data.result).toBeNull();
  });

  it('7. Duplicate Detection: Detects existing participant Aarav Patel on Name + DOB + School + State', async () => {
    const regAuth = await loginAs('regdesk.02');
    const demoStudent = await prisma.student.findUnique({ where: { participantId: 'NCSC-CG-0142' } });

    const res = await fetch(`${BASE_URL}/api/registration/verify-duplicate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regAuth.accessToken}`
      },
      body: JSON.stringify({
        fullName: demoStudent.fullName,
        dateOfBirth: demoStudent.dateOfBirth.toISOString(),
        school: demoStudent.school,
        stateId: demoStudent.stateId
      })
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.isDuplicate).toBe(true);
    expect(data.existingRecord.participantId).toBe('NCSC-CG-0142');
  });

  it('8. Volunteer Role: Volunteer can login, verify Event Pass QR, block duplicate entry, and is blocked from Super Admin', async () => {
    const volAuth = await loginAs('volunteer.01');
    expect(volAuth.user.role).toBe('VOLUNTEER');

    // Negative RBAC check: Volunteer blocked from Super Admin overview
    const forbiddenRes = await fetch(`${BASE_URL}/api/superadmin/overview`, {
      headers: { Authorization: `Bearer ${volAuth.accessToken}` }
    });
    expect(forbiddenRes.status).toBe(403);

    // Real Event Pass QR verification for Aarav Sharma (NCSC-CG-0142)
    const student = await prisma.student.findUnique({ where: { participantId: 'NCSC-CG-0142' } });
    const found = await prisma.eventRegistration.findFirst({ where: { studentId: student.id } });
    expect(found).not.toBeNull();
    // Start from a not-yet-scanned pass so the test can run again without a reseed.
    const reg = await prisma.eventRegistration.update({
      where: { id: found.id },
      data: { status: 'REGISTERED', attendedAt: null }
    });

    const qrPayload = JSON.stringify({
      passType: 'EVENT_ENTRY',
      eventId: reg.eventId,
      token: reg.qrToken,
      participantId: 'NCSC-CG-0142'
    });

    // First scan admits entry
    const scan1 = await fetch(`${BASE_URL}/api/volunteer/verify-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${volAuth.accessToken}`
      },
      body: JSON.stringify({ code: qrPayload })
    });
    expect(scan1.status).toBe(200);
    const data1 = await scan1.json();
    expect(data1.scanType).toBe('EVENT_ENTRY');
    expect(data1.alreadyScanned).toBe(false);
    expect(data1.registration.status).toBe('ATTENDED');

    // Second scan detects duplicate entry
    const scan2 = await fetch(`${BASE_URL}/api/volunteer/verify-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${volAuth.accessToken}`
      },
      body: JSON.stringify({ code: qrPayload })
    });
    expect(scan2.status).toBe(200);
    const data2 = await scan2.json();
    expect(data2.alreadyScanned).toBe(true);
  });

  it('9. Volunteer ID Verification: Rejects tampered QR token and verifies valid Digital ID QR', async () => {
    const volAuth = await loginAs('volunteer.01');
    const student = await prisma.student.findUnique({ where: { participantId: 'NCSC-CG-0142' } });

    // Tampered token rejected
    const badScan = await fetch(`${BASE_URL}/api/volunteer/verify-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${volAuth.accessToken}`
      },
      body: JSON.stringify({ code: JSON.stringify({ participantId: 'NCSC-CG-0142', token: 'tampered-token' }) })
    });
    expect(badScan.status).toBe(403);

    // Valid token accepted
    const goodScan = await fetch(`${BASE_URL}/api/volunteer/verify-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${volAuth.accessToken}`
      },
      body: JSON.stringify({ code: JSON.stringify({ participantId: 'NCSC-CG-0142', token: student.qrToken }) })
    });
    expect(goodScan.status).toBe(200);
    const data = await goodScan.json();
    expect(data.scanType).toBe('ID_CARD');
    expect(data.student.participantId).toBe('NCSC-CG-0142');
  });
});
