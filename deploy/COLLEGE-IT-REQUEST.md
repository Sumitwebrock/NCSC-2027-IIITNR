# Server request: NCSC 2026 Digital Platform

**For:** IIIT Naya Raipur IT / Network team
**Purpose:** host the NCSC participant web app (website + installable phone app) for ~1000
students and staff using it at the same time during the event, plus a few weeks before for registration.

## 1. Virtual machine

| Item | Needed |
|---|---|
| OS | Ubuntu Server 22.04 or 24.04 LTS (64-bit) |
| CPU / RAM | 2 vCPU, 4 GB RAM minimum (4 vCPU / 8 GB preferred during event days) |
| Disk | 40 GB (SSD preferred) |
| Access | SSH login for one maintainer, with `sudo` |
| Availability | Running 24×7 from setup until one week after the event |

## 2. Network (most important)

| Item | Needed | Why |
|---|---|---|
| Public IP or NAT from the internet | Yes | Students open the app on **mobile data**, not only campus Wi-Fi |
| Inbound TCP **80** and **443** open from the internet | Yes | Website (HTTPS) and certificate renewal |
| Inbound TCP 22 (SSH) | From campus / VPN only is fine | Maintenance |
| Outbound HTTPS (443) to the internet | Yes | Phone notifications (Google FCM, Apple, Mozilla push servers), software updates, Docker images |
| If outbound traffic must go through a proxy | Share the proxy address | Server setup needs it |
| Long-lived HTTPS connections not cut by a firewall / load balancer | ≥ 1 hour idle timeout | Live dashboard updates use one open connection per user |

## 3. Domain and certificate

- A DNS name pointing to the VM, for example **`ncsc.iiitnr.edu.in`** (A record → public IP).
- HTTPS certificate: either
  - **(preferred)** allow us to use free Let's Encrypt certificates (needs port 80 open as above), or
  - provide the institute's certificate + key for that name.

HTTPS is mandatory: phone install and notifications do not work without it.

## 4. Software we will install

Docker (with Compose), nginx, certbot, PostgreSQL 16 (runs inside Docker). Nothing else.

## 5. Data and security

- Data stored: participant names, school, state, guardian phone, project details, evaluation scores.
  Participants are minors; access is role-based and every change is audit-logged.
- Database backups are taken hourly during the event / daily otherwise, kept on the VM
  (`/opt/ncsc/backups`). **Please also include the VM in the institute's regular backup**, or give
  us a location to copy backups to.
- Contact for this server: ________________ (name / phone / email)

Thank you.
