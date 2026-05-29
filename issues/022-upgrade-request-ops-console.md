---
title: In-app upgrade request + ops console tier flip
labels: ready-for-agent
type: AFK
issue: 022
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Self-serve Standard tier upgrade with manual ops confirmation.

Schema: `upgrade_requests` (club_id, status: pending | approved | rejected, requested_at, resolved_at).

Mobile: Settings → **Upgrade to Standard** shows pricing (25–40 JOD/month) and Nasaq CliQ/bank payment instructions. Tapping "I've paid" creates pending upgrade request.

Ops panel (protected by `is_nasaq_admin`):
- Search clubs by name
- View member/team counts per club
- Upgrade request queue
- One-click **Approve** → club plan set to `standard`, request resolved
- **Reject** with optional reason

On approval, fee/attendance/announcement features unlock immediately via `subscription-gating`.

## Acceptance criteria

- [ ] Admin can submit upgrade request from mobile app
- [ ] Duplicate pending request prevented for same club
- [ ] Ops can search clubs and view member/team counts
- [ ] Ops sees pending upgrade requests queue
- [ ] Ops approve flips club to standard tier instantly
- [ ] Ops reject marks request rejected; club stays free
- [ ] Standard tier unlocks fees, attendance, announcements, higher limits
- [ ] Non-ops users cannot access ops console routes

## Blocked by

- #002 Admin phone OTP login + club creation
- #003 Teams CRUD + free-tier team limit
