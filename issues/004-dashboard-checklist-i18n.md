---
title: Dashboard shell + onboarding checklist + i18n (ar/en)
labels: ready-for-agent
type: AFK
issue: 004
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Admin home screen with operational snapshot placeholders and a persistent onboarding checklist. Supports Arabic (default, RTL) and English via in-app language toggle.

Dashboard shows: total members count, upcoming events count, outstanding fees count (zero/placeholder until feature slices land). Quick-action button placeholders optional.

Checklist items (dismissible individually, persisted per club):
1. Create your first team
2. Import or add members
3. Create your first event
4. Invite a coach

Items auto-complete when the corresponding action is detected (e.g. team exists → item 1 done). Admin can manually dismiss remaining items.

i18n: all dashboard and checklist strings in ar + en resource files; RTL layout verified for Arabic.

## Acceptance criteria

- [ ] Admin dashboard renders stat cards (members, events, fees) — may show 0 until data exists
- [ ] Onboarding checklist visible on first login; persists dismissed/completed state
- [ ] Checklist item auto-completes when underlying entity exists
- [ ] Language toggle switches all dashboard strings between Arabic and English
- [ ] Arabic layout is RTL-correct
- [ ] Checklist survives app restart (persisted server-side or local sync)

## Blocked by

- #002 Admin phone OTP login + club creation
- #003 Teams CRUD + free-tier team limit
