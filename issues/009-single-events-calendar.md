---
title: Single events + calendar UI (admin & coach)
labels: ready-for-agent
type: AFK
issue: 009
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Create, view, edit, and delete one-off club events. Events have type (training / match / club event), start/end datetime (Asia/Amman display), optional location text, optional Google Maps URL, and audience (specific team or club-wide).

Schema: `events` (club_id, team_id nullable, series_id nullable, type, start, end, location, maps_url).

Module: `event-calendar.create-event`, list with filters by team and date range.

Mobile calendar view (list or month — list acceptable for MVP) showing upcoming events. Admin can create for any team or club-wide. Coach can create/edit/delete only for assigned teams (RBAC enforced).

## Acceptance criteria

- [ ] Admin can create a one-off event assigned to a team or club-wide
- [ ] Admin can add location and Google Maps link; link opens in maps app/browser
- [ ] Admin can edit and delete events
- [ ] Coach can create/edit/delete events for assigned teams only
- [ ] Coach receives 403 for events on unassigned teams
- [ ] Calendar lists upcoming events sorted by start time
- [ ] Event times display correctly in Jordan timezone (UTC+3)

## Blocked by

- #003 Teams CRUD + free-tier team limit
- #007 Coach invite + RBAC + role-based app navigation
