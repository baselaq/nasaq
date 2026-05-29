---
title: Multi-team switcher
labels: ready-for-agent
type: AFK
issue: 008
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Shared team picker component in the mobile app. Admin sees all club teams; coach sees only assigned teams. Selecting a team filters dashboard stats, roster list, and calendar views to that team. "All teams" option available for admin.

Switcher state persists during session (and optionally across restarts). Filtering is client-side against already-fetched data where possible; API query params `?team_id=` supported on list endpoints.

## Acceptance criteria

- [ ] Team switcher visible on dashboard, roster, and calendar screens
- [ ] Admin can select any team or "All teams"
- [ ] Coach sees only assigned teams in switcher
- [ ] Roster list filters by selected team
- [ ] Dashboard stat cards reflect selected team scope
- [ ] Calendar shows events for selected team (+ club-wide events always visible)
- [ ] Selected team persists when navigating between tabs

## Blocked by

- #003 Teams CRUD + free-tier team limit
- #004 Dashboard shell + onboarding checklist + i18n (ar/en)
