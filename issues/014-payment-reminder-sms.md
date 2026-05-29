---
title: Automated payment reminder SMS
labels: ready-for-agent
type: HITL
issue: 014
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Automated SMS payment reminders for unpaid/overdue invoices on Standard-tier clubs.

Module: `payment-reminder-scheduler` with cadence:
- T-7 days before due date
- On due date
- T+3 days after due date (if still unpaid or overdue)

Cron job or scheduled worker calls `process-due-reminders(now)`. Each SMS includes payment magic link. Idempotent via `sms_log` table — each `(invoice_id, reminder_type)` sent at most once.

Routes SMS to `resolve-notification-phone(member)`.

**HITL:** Requires SMS provider account credentials (Unifonic, Twilio, or equivalent) and Jordan sender ID approval. Dev environment uses mock/logging provider.

## Acceptance criteria

- [ ] Reminder scheduled automatically when invoice created with due date
- [ ] T-7, due date, and T+3 reminders sent for eligible unpaid invoices
- [ ] No duplicate SMS for same invoice + reminder type
- [ ] SMS body is Arabic and includes payment magic link
- [ ] Reminders not sent for paid or pending_confirmation invoices
- [ ] `payment-reminder-scheduler` unit tests pass with fixed clock
- [ ] SMS provider configurable via env; mock provider works in dev

## Blocked by

- #012 Fee types + invoice assignment + CliQ payment magic-link
- #013 Payment confirmation queue + manual cash + fees dashboard

## HITL notes

Human must provision SMS provider account and add credentials to deployment env before production send.
