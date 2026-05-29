---
title: Recurring event series (materialized instances)
labels: ready-for-agent
type: AFK
issue: 010
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Extend event creation with recurrence: admin/coach selects "repeat weekly" and a count (e.g. 8 weeks). System materializes separate `events` rows sharing a `series_id`. No RRULE engine.

Edit flows:
- **Edit this instance** — update single row
- **Edit all future** — update this and subsequent rows in series
- **Edit entire series** — update all rows in series

Delete flows mirror edit scopes.

Unit tests for materialization (8 weekly instances created) and edit scopes (one vs future vs all).

## Acceptance criteria

- [ ] Admin can create a weekly recurring series of N instances
- [ ] All instances share `series_id` and appear on calendar
- [ ] Admin can edit one instance without affecting others
- [ ] Admin can edit all future instances in a series
- [ ] Admin can edit entire series at once
- [ ] Delete scopes work analogously to edit scopes
- [ ] Coach can create recurring series for assigned teams only
- [ ] `event-calendar` materialization and edit-scope unit tests pass

## Blocked by

- #009 Single events + calendar UI (admin & coach)
