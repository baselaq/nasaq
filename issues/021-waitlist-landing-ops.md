---
title: Waitlist landing page + ops signup approval
labels: ready-for-agent
type: AFK
issue: 021
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Public acquisition funnel for waitlist-gated launch.

Schema: `waitlist_entries` (name, phone, club_name, status: pending | approved | rejected, created_at).

Next.js public landing page (Arabic primary, can include English): value proposition, waitlist form (name, phone, club name). Submission creates pending entry with confirmation message.

Ops panel route (protected by `is_nasaq_admin`): list pending waitlist entries; **Approve** sends signup invite SMS with deep link to admin OTP flow; **Reject** marks rejected.

Signup invite SMS uses same OTP/auth infrastructure as #002.

## Acceptance criteria

- [ ] Public landing page renders with waitlist form
- [ ] Form submission creates waitlist entry with pending status
- [ ] User sees confirmation after submission
- [ ] Ops admin can list pending waitlist entries
- [ ] Ops admin can approve entry → signup invite SMS sent
- [ ] Ops admin can reject entry
- [ ] Approved user can complete admin signup via invite link
- [ ] Non-ops users cannot access waitlist management routes

## Blocked by

- #001 Monorepo scaffold + domain test harness
- #002 Admin phone OTP login + club creation
