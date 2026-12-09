# Going live: NCSC Platform on the college VM (~1000 concurrent users)

One Ubuntu VM is enough: **2 vCPU, 4 GB RAM, 40 GB disk**. What to ask the IT team for (public
access, ports, domain, outbound internet) is in **[deploy/COLLEGE-IT-REQUEST.md](deploy/COLLEGE-IT-REQUEST.md)**.

The app runs as a single Node process next to PostgreSQL, both in Docker, behind nginx (HTTPS).
Do not run several app replicas: the live-update hub is in memory.

## 1. Copy the project to the VM

On your laptop:

```bash
./deploy/package.sh                                   # makes release/ncsc-<date>.tar.gz
scp release/ncsc-*.tar.gz <user>@<vm-address>:/tmp/
```

On the VM:

```bash
sudo mkdir -p /opt/ncsc && sudo tar -xzf /tmp/ncsc-*.tar.gz -C /opt/ncsc && cd /opt/ncsc
```

## 2. Install everything with one command

```bash
sudo DOMAIN=ncsc.iiitnr.edu.in EMAIL=it-admin@iiitnr.edu.in ./deploy/setup.sh
```

(Behind a proxy? Add `HTTPS_PROXY=http://proxy:port` before `./deploy/setup.sh`.)

It installs Docker, nginx and certbot; creates `.env` with random secrets; builds and starts the app and
database; creates states, permissions and the first **Super Admin**; sets up HTTPS (Let's Encrypt) and
hourly backups. At the end it prints the Super Admin password **once** and a QR code for the Super
Admin's authenticator app. The Super Admin must set a new password at first login.

If HTTPS fails, DNS or port 80 is not ready yet: fix it with IT and run `sudo ./deploy/setup.sh` again.

> Never run `prisma/seed.ts` on the live server: it deletes everything and loads demo data.
> It refuses to run when `NODE_ENV=production`.

## 3. Updates

Copy a new package the same way, extract it over `/opt/ncsc` (your `.env` and data are kept), then:

```bash
cd /opt/ncsc && sudo ./deploy/setup.sh
```

Migrations apply on start; clients reconnect to live updates by themselves.

## 4. Backups

`setup.sh` schedules `deploy/backup.sh` hourly (keeps the last 14 dumps in `/opt/ncsc/backups`).
Copy `backups/` off the server daily, or ask IT to include the VM in their backups.
Test a restore once before the event (command is in `deploy/backup.sh`).

## 5. Monitoring

- Health: `https://<domain>/api/health` returns 200 with DB status and the live-connection count.
  Point a free uptime monitor (UptimeRobot, Better Stack) at it.
- Logs: `docker compose logs -f app`
- Restart policy is `unless-stopped`; the container also has a Docker healthcheck.

## 6. Phone app & notifications

There is no app-store app: the website **is** the phone app (a PWA). Share one link (e.g. the
QR on the login slip / posters). It needs **HTTPS** (step 3); push and install do not work on plain http.

| Phone | Install | Notifications |
|---|---|---|
| Android (Chrome, Edge, Samsung) | "Install app" button on the student home, or browser menu → Install | Tap **Turn on notifications** |
| iPhone / iPad (iOS 16.4+) | Safari → Share → **Add to Home Screen** | Only after opening it from the Home Screen icon, then **Turn on notifications** |
| Desktop (staff) | Optional | Bell icon in the top bar |

What sends a notification: announcements (Admin / mentor, by audience), ticket replies and status
changes (to whoever raised it), new tickets (to helpdesk staff), newly published workshops (students),
results published (students).

Push keys (VAPID) are generated on first start and stored in the database; nothing to configure.
To pin them yourself, set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:you@domain`
(`npx web-push generate-vapid-keys`). Changing keys later means everyone must tap "Turn on notifications" again.

## 7. Accounts before the event

- **Staff:** Admin → User Accounts → **Import staff** (Excel template inside). Download the login sheet
  it gives you; passwords are shown once. Everyone sets their own password at first sign-in.
- **Students:** mentors (or Admin) → **Import students** from the state list Excel. Students get their
  login slip (printable, with the app link) from the registration desk at **first check-in**.
  Lost slip: Check-in screen → "Issue a new app password".
- Disable / re-enable any account from User Accounts; disabled users are signed out immediately.

## Notes on scale

- 1000 open live-update (SSE) connections is light for one Node process.
- Rate limits are **per user** once logged in (300 req/min), and login is limited
  per username, because most students share one campus Wi-Fi IP.
- Postgres pool: `connection_limit=20` in `DATABASE_URL`; Postgres allows 100.
