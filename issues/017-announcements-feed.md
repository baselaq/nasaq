---
title: Announcements feed + copy-to-WhatsApp
labels: ready-for-agent
type: AFK
issue: 017
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Standard-tier one-way announcements for admins and coaches.

Schema: `announcements` (club_id, author_id, audience_type: club | team | members, audience_ref, body, created_at).

Module: `announcement-feed`:
- `post(club, author, audience, body)`
- `list(club, filters, pagination)` — newest first
- `build-share-payload(announcement)` → `{ text }` for WhatsApp copy

Admin can post to entire club, a team, or selected members. Coach can post to assigned teams only. No attachments in Phase 1.

Mobile: compose announcement, pick audience, publish; feed view newest-first; **Copy for WhatsApp** button on each announcement.

No automated member push — copy-to-WhatsApp is the delivery path for members.

## Acceptance criteria

- [ ] Announcements blocked on Free tier with upgrade CTA
- [ ] Admin can post to club, team, or selected members
- [ ] Coach can post to assigned teams only; 403 for other teams
- [ ] Feed displays announcements newest first
- [ ] Copy-for-WhatsApp copies announcement text to clipboard
- [ ] Coach cannot post club-wide announcements (unless assigned to all — clarify: admin only for club-wide)

## Blocked by

- #007 Coach invite + RBAC + role-based app navigation
