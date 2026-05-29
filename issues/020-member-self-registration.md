---
title: Member self-registration invite link
labels: ready-for-agent
type: AFK
issue: 020
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Admin generates a club self-registration invite link. Prospective members open the link on mobile web (Arabic RTL), submit their details (name, DOB, phone, guardian if minor, sport, preferred team), and are created with **Pending** status until admin approves.

Next.js self-registration page: club-branded header, form validation including guardian rule, success confirmation in Arabic.

Admin mobile: generate/copy invite link; pending members appear in roster with Pending status; admin can approve (→ Active) or reject (delete/archive).

Reuses magic-link token infrastructure with club-scoped invite token (longer TTL acceptable, e.g. 30 days).

## Acceptance criteria

- [ ] Admin can generate and copy a self-registration invite link
- [ ] Prospective member can submit registration form via magic-link web
- [ ] Guardian phone required for minors on self-registration
- [ ] New member created with Pending status
- [ ] Admin can approve pending member (→ Active) from roster
- [ ] Admin can reject/remove pending registration
- [ ] Self-registration respects free-tier 30-member cap
- [ ] Page is Arabic-only with RTL layout

## Blocked by

- #005 Member roster CRUD + guardian rule + search/filter
- #011 RSVP magic-link web + overrides + event summary
