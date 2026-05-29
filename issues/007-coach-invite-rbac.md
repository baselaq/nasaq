---
title: Coach invite + RBAC + role-based app navigation
labels: ready-for-agent
type: AFK
issue: 007
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Admin invites coaches by phone number. Coach receives SMS invite, logs in via same OTP flow, and lands in a coach-scoped UI within the same Expo app.

Schema: `coach_team_assignments` (user_id, team_id). Admin selects one or more teams when inviting.

Module: `rbac-service` with permission matrix — coach can manage events, announcements, attendance, RSVP for assigned teams only; cannot access fees, member CRUD, club settings, or coach invites.

Mobile: post-login routing by `club_memberships.role`. Admin tabs: Dashboard, Roster, Fees, Calendar, Announcements, Settings. Coach tabs: Dashboard, Calendar, Attendance, Announcements. Fee and member management screens inaccessible/hidden for coach.

Unit tests for RBAC: coach denied on member create, fee confirm, club settings; allowed on event create for assigned team, denied for unassigned team.

## Acceptance criteria

- [ ] Admin can invite coach by phone and assign one or more teams
- [ ] Coach receives invite SMS and can log in with OTP to same app
- [ ] Coach sees only assigned teams in scoped views
- [ ] Coach UI excludes fees, member CRUD, and settings
- [ ] API returns 403 when coach attempts admin-only actions
- [ ] `rbac-service` unit tests cover admin vs coach permission matrix

## Blocked by

- #002 Admin phone OTP login + club creation
- #003 Teams CRUD + free-tier team limit
