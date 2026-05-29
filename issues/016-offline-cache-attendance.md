---
title: Offline roster/events cache + offline attendance queue
labels: ready-for-agent
type: AFK
issue: 016
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Mobile offline support for coaches (and read-only for admins).

Module: `offline-cache` (client-side):
- Cache roster and next 14 days of events on successful fetch
- Display stale banner with `cached_at` timestamp when offline
- Queue attendance marks locally when offline

Sync API: `sync-offline-batch(coach_id, marks[])` — last-write-wins by `client_timestamp` while session open; reject marks for locked sessions with `{ code: session_locked, dropped_count }`.

Mobile UX: offline banner; attendance marks queued with pending indicator; on reconnect auto-flush queue; show error toast for dropped locked marks ("2 marks couldn't sync — session closed").

All writes except coach offline attendance require connectivity.

## Acceptance criteria

- [ ] Roster and upcoming events viewable without network from cache
- [ ] Stale banner shows last cached timestamp when offline
- [ ] Coach can mark attendance while offline; marks queued locally
- [ ] Queue syncs automatically on reconnect
- [ ] Last-write-wins applies for marks on open sessions
- [ ] Marks for locked sessions dropped with user-visible error
- [ ] Admin write actions (member create, fee assign) blocked offline with message

## Blocked by

- #015 Attendance marking + RSVP pre-population + 24h lock (online)
