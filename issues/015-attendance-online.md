---
title: Attendance marking + RSVP pre-population + 24h lock (online)
labels: ready-for-agent
type: AFK
issue: 015
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Standard-tier attendance tracking for coaches and admins.

Schema: `attendance_records` (event_id, member_id, status, marked_by, client_timestamp).

Module: `attendance-service`:
- `get-session-roster(event_id)` — team members with RSVP pre-suggestion (going → present default)
- `mark-attendance(event_id, member_id, status, actor, client_timestamp)`
- `is-session-locked(event_id, now)` — true if now > event.end + 24h

Mobile: coach opens event → sees roster with attendance toggles (present / absent / excused or binary present/absent — pick one and document); marks each member. Admin can view and edit. Admin views per-member attendance history across events.

Online-only in this slice (offline queue is #016).

Unit tests: lock enforcement, RSVP pre-population mapping, reject marks on locked session.

## Acceptance criteria

- [ ] Attendance features blocked on Free tier
- [ ] Coach can mark attendance for assigned team events
- [ ] Roster pre-populated from RSVP (going suggested present)
- [ ] Admin can view and override attendance marks
- [ ] Admin can view attendance history per member
- [ ] Marks rejected with `session_locked` after event end + 24h
- [ ] `attendance-service` lock and pre-population unit tests pass

## Blocked by

- #009 Single events + calendar UI (admin & coach)
- #011 RSVP magic-link web + overrides + event summary
- #007 Coach invite + RBAC + role-based app navigation
