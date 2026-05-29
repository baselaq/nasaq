---
title: Payment confirmation queue + manual cash + fees dashboard
labels: ready-for-agent
type: AFK
issue: 013
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Complete the payment lifecycle after CliQ transfer.

Magic-link web: member taps **"I've paid"** → invoice transitions to `pending_confirmation`.

Mobile admin:
- **Pending queue** on dashboard listing all pending_confirmation invoices with member name, amount, reference code
- **Confirm** → `paid`; **Reject** → `unpaid`
- **Manual record** → admin marks cash or bank transfer as `paid` directly (skips pending)
- **Fees dashboard** → totals: collected, outstanding, overdue across club

Search/filter invoices by status, member, reference code.

## Acceptance criteria

- [ ] Member can tap "I've paid" on payment magic-link page
- [ ] Invoice moves to pending_confirmation on member action
- [ ] Admin sees pending queue with member, amount, and reference
- [ ] Admin can confirm (→ paid) or reject (→ unpaid) pending payments
- [ ] Admin can manually record cash/bank payment as paid
- [ ] Dashboard shows collected, outstanding, and overdue totals
- [ ] Invoice list filterable by status and searchable by reference code
- [ ] Invalid transitions rejected (e.g. confirm already-paid invoice)

## Blocked by

- #012 Fee types + invoice assignment + CliQ payment magic-link
