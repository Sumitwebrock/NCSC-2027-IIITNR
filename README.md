# NCSC Digital Management Platform · IIIT Naya Raipur

Unified Progressive Web App (PWA) and Operational Control Platform for the **National Child Science Congress (NCSC)** hosted at **IIIT Naya Raipur**.

Replaces manual spreadsheets, physical queues, paper scorecards, and untracked helpdesk requests with a single relational source of truth and 7 role-scoped portals.

---

## Quick Start (Local Development)

### Prerequisites
- Node.js v20+ and npm v10+ (no Docker or Postgres install needed: dev uses an embedded PostgreSQL)

### 1. Install, create the database, load demo data
```bash
npm install
npm run db:local          # leave running in its own terminal (embedded Postgres on :54329)
npm run db:setup          # in another terminal: apply migrations + demo seed
```
Then stop `db:local` (Ctrl+C); `npm run dev` starts it for you from now on.

### 2. Run
Server code (`src/server`, `server.js`) is not hot-reloaded: restart `npm run dev` after changing it. Pages reload on save.

```bash
npm run dev               # Postgres + Next.js app with the API on http://localhost:5173
```

### 3. Tests
```bash
npm test                  # needs the local DB running and freshly seeded
```

### 4. Production
See **[DEPLOY.md](DEPLOY.md)**. Never run the demo seed against the live database.

---

## Demo Accounts & Role Switcher

The application includes a collapsible **Demo Role Switcher** at the top of the screen for instant persona evaluation. You can also sign in manually via each role's portal login page using the standard demo password **`ncsc@2026`** (and TOTP **`123456`** for 2FA-enforced Admin roles; this works only with `DEMO_MODE=true` in local development, never in production).

| Role | Username | Portal Login URL | Scope & Key Capabilities |
|---|---|---|---|
| **Super Admin (L2)** | `superadmin` | `/superadmin/login` | Full governance, RBAC permissions matrix editor, mentor assignment, panel auto-allocation, results approval, audit logs |
| **Admin (L1)** | `admin.02` | `/admin/login` | Campus operations dashboard, user accounts, password resets, announcements, event schedule |
| **State Mentor** | `mentor.odisha` | `/mentor/login` | Scoped strictly to Odisha students, 3-step pre-registration wizard, contingent check-in tracking, reports |
| **Registration Desk** | `regdesk.02` | `/regdesk/login` | Global participant search, 4-field duplicate detection, ID & QR generation, camera QR check-in, corrections |
| **Evaluation Judge** | `judge.panelb.01` | `/judge/login` | Scoped to Panel B only, 5-criteria scoring (/50), automatic score locking, correction request workflow |
| **Helpdesk Staff** | `helpdesk.nsahu` | `/helpdesk/login` | Priority P1–P4 ticket queue, live response thread, department escalations, SLA reports |
| **Student Participant** | `NCSC-CG-0142` | `/student/login` | Mobile-first PWA, offline Digital ID card & QR, schedule, workshop registration, QR passes, evaluation tracker |

*(Note: **Bihar (`BR`)** is intentionally left without an assigned mentor in the seed data so Super Admin can demonstrate assigning a mentor via `/superadmin/states-mentors`.)*

---

## Architecture Overview

- **App:** Next.js 15 (App Router) in JavaScript. `server.js` runs one Node process: the Express API on `/api` and `/uploads`, and Next.js for every page.
- **Frontend:** React 19, Tailwind CSS, TanStack Query, React Router v6 inside a client-only catch-all page (`app/[[...slug]]/page.jsx`), Recharts, `html5-qrcode`, `qrcode`, `xlsx`. PWA: `public/manifest.webmanifest` and a service worker (`public/sw.js`) for offline ID card and Web Push.
- **Backend:** Node.js, Express (`src/server`), Prisma ORM, JWT + TOTP (`otplib`), `bcryptjs`, Server-Sent Events (SSE) realtime hub.
- **Database:** PostgreSQL via Prisma migrations (`prisma/migrations`). Local dev uses an embedded Postgres (`npm run db:local`).
- **Security:**
  - Server-side Role + Scope enforcement on every endpoint.
  - Lockout after 5 failed login attempts.
  - Locked institutional fields on student profiles (State, School, Class, DOB) cannot be modified by students.
  - Confidential judge scores remain hidden from students and mentors until explicitly approved & published by Super Admin.
  - Append-only `AuditLog` capturing logins, check-ins, password resets, score submissions, and setting toggles.
