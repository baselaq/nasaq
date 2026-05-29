---
title: Activity feed + dashboard quick actions
labels: ready-for-agent
type: AFK
issue: 019
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Wire the admin dashboard with live data and an activity feed aggregating recent club events.

Module: `activity-feed.list(club, limit)` pulling from:
- Payment status changes (confirmed, pending, new invoice)
- New members (created, self-registered pending)
- RSVPs submitted or overridden
- Announcements posted

Dashboard stat cards now show real counts: total members, upcoming events (next 7 days), outstanding fee total (unpaid + overdue).

Quick actions (one tap from dashboard):
- Add member → roster create form
- Record payment → fee/manual payment flow
- Create event → calendar create form

## Acceptance criteria

- [ ] Dashboard stat cards show live member count, upcoming events count, outstanding fees total
- [ ] Activity feed lists recent items with type, summary, and timestamp
- [ ] Feed updates after relevant actions (payment confirmed, member added, RSVP received)
- [ ] Quick action "Add member" navigates to create member form
- [ ] Quick action "Record payment" navigates to fee/payment flow
- [ ] Quick action "Create event" navigates to event create form
- [ ] Feed respects team switcher filter when a team is selected

## Blocked by

- #005 Member roster CRUD + guardian rule + search/filter
- #011 RSVP magic-link web + overrides + event summary
- #013 Payment confirmation queue + manual cash + fees dashboard
- #017 Announcements feed + copy-to-WhatsApp
