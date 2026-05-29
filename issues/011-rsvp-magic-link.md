---
title: RSVP magic-link web + overrides + event summary
labels: ready-for-agent
type: AFK
issue: 011
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

End-to-end RSVP flow via magic-link web (Next.js, Arabic RTL).

Schema: `rsvps` (event_id, member_id, status: going | not_going | maybe | no_response).

Auth: `auth-service` issues signed magic tokens `{ member_id, action_type: rsvp, action_id: event_id, club_id, exp }` with 72h TTL. Page requires last 4 digits of notification phone (guardian for minors) before showing event or accepting submission.

Next.js RSVP page: show event details → verify last-4 → submit going/not going/maybe.

Mobile (admin/coach): RSVP summary on event detail (counts per status including no_response); override any member's RSVP; **Copy RSVP link** button generating per-member or per-event link for WhatsApp sharing.

Module: `event-calendar.set-rsvp(event_id, member_id, status, actor)`.

Unit tests for magic token expiry and last-4 verification rejection.

## Acceptance criteria

- [ ] Parent opens RSVP magic link on mobile browser without installing app
- [ ] Last-4 verification required before viewing event or submitting RSVP
- [ ] Parent can submit going, not going, or maybe
- [ ] Admin/coach see RSVP summary with all four states counted
- [ ] Admin/coach can override RSVP on behalf of any team member
- [ ] Admin/coach can copy shareable link for WhatsApp
- [ ] Expired or invalid token shows Arabic error page
- [ ] Magic-link page is Arabic-only with correct RTL layout

## Blocked by

- #005 Member roster CRUD + guardian rule + search/filter
- #009 Single events + calendar UI (admin & coach)
