---
title: Fee types + invoice assignment + CliQ payment magic-link
labels: ready-for-agent
type: AFK
issue: 012
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Standard-tier fee management with CliQ reference-based payment via magic-link web.

Schema: `fee_types` (club_id, name, default_amount_jod), `invoices` (member_id, fee_type_id, amount_jod, status, due_date, reference_code unique).

Module: `fee-billing` with state machine:

```
unpaid ──member-marked-paid──► pending_confirmation ──admin-confirmed──► paid
   │                                    └──admin-rejected──► unpaid
   └──past-due-date──► overdue
```

Standard tier required — `subscription-gating.feature-enabled(club, fees)` gates all fee endpoints; free tier shows upgrade prompt.

Admin: create fee types; assign fee to individual members or entire team (bulk invoice creation); each invoice gets unique searchable `reference_code`. Club settings include `cliq_alias`.

Next.js payment magic-link (Arabic RTL): verify token (7d TTL) + last-4 → show CliQ alias, amount, reference → member can view (no "I've paid" yet — that's #013).

Mobile: fee list per member, invoice detail, copy payment link for WhatsApp. SMS routes to `resolve-notification-phone(member)`.

Unit tests: state machine transitions, overdue computation, reference uniqueness.

## Acceptance criteria

- [ ] Fee features blocked on Free tier with upgrade CTA
- [ ] Admin on Standard can create fee types and assign to members or teams
- [ ] Each invoice has unique reference code and due date
- [ ] Payment magic link shows CliQ alias, amount, and reference after last-4 verify
- [ ] Guardian phone used for notification routing on minor members
- [ ] Admin can copy payment link for WhatsApp sharing
- [ ] `fee-billing` state machine unit tests pass

## Blocked by

- #005 Member roster CRUD + guardian rule + search/filter
- #003 Teams CRUD + free-tier team limit
