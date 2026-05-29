# Nasaq Phase 1 — Issue Index

Parent PRD: [`prd.md`](../prd.md)

## API platform (NestJS)

Before feature slices #002+, complete the NestJS foundation in [`issues/api/`](./api/README.md):

**api-001 → api-002 + api-003 + api-004 (parallel) → api-005**

Product issue #001's Fastify API deliverable is superseded by **api-001**. Issue #002 requires **api-005**.

---

All issues labeled **`ready-for-agent`**. Publish to GitHub Issues when `gh` is available:

```bash
for f in issues/*.md; do
  gh issue create --title "$(grep '^title:' "$f" | sed 's/title: //')" \
    --label "ready-for-agent" \
    --body "$(sed '/^---$/,$d' "$f" | tail -n +2)"
done
```

## Dependency order

| # | Issue | Type | Blocked by |
| :-: | :---- | :--- | :--------- |
| 001 | [Monorepo scaffold + domain test harness](./001-monorepo-scaffold.md) | AFK | — |
| 002 | [Admin phone OTP login + club creation](./002-admin-otp-club-creation.md) | AFK | 001, [api-005](./api/api-005-auth-guards-rate-limiting.md) |
| 003 | [Teams CRUD + free-tier team limit](./003-teams-crud-tier-limits.md) | AFK | 002 |
| 004 | [Dashboard shell + onboarding checklist + i18n](./004-dashboard-checklist-i18n.md) | AFK | 002, 003 |
| 005 | [Member roster CRUD + guardian rule + search/filter](./005-member-roster-crud.md) | AFK | 003 |
| 006 | [CSV import (template + column mapper) + export](./006-csv-import-export.md) | AFK | 005 |
| 007 | [Coach invite + RBAC + role-based app navigation](./007-coach-invite-rbac.md) | AFK | 002, 003 |
| 008 | [Multi-team switcher](./008-multi-team-switcher.md) | AFK | 003, 004 |
| 009 | [Single events + calendar UI](./009-single-events-calendar.md) | AFK | 003, 007 |
| 010 | [Recurring event series (materialized instances)](./010-recurring-event-series.md) | AFK | 009 |
| 011 | [RSVP magic-link web + overrides + event summary](./011-rsvp-magic-link.md) | AFK | 005, 009 |
| 012 | [Fee types + invoice assignment + CliQ payment magic-link](./012-fees-cliq-magic-link.md) | AFK | 005, 003 |
| 013 | [Payment confirmation queue + manual cash + fees dashboard](./013-payment-confirmation-queue.md) | AFK | 012 |
| 014 | [Automated payment reminder SMS](./014-payment-reminder-sms.md) | **HITL** | 012, 013 |
| 015 | [Attendance marking + RSVP pre-population + 24h lock](./015-attendance-online.md) | AFK | 009, 011, 007 |
| 016 | [Offline roster/events cache + offline attendance queue](./016-offline-cache-attendance.md) | AFK | 015 |
| 017 | [Announcements feed + copy-to-WhatsApp](./017-announcements-feed.md) | AFK | 007 |
| 018 | [Push notifications (admin & coach)](./018-push-notifications.md) | **HITL** | 011, 013, 017 |
| 019 | [Activity feed + dashboard quick actions](./019-activity-feed-quick-actions.md) | AFK | 005, 011, 013, 017 |
| 020 | [Member self-registration invite link](./020-member-self-registration.md) | AFK | 005, 011 |
| 021 | [Waitlist landing page + ops signup approval](./021-waitlist-landing-ops.md) | AFK | 001, 002 |
| 022 | [In-app upgrade request + ops console tier flip](./022-upgrade-request-ops-console.md) | AFK | 002, 003 |
| 023 | [Privacy policy + compliance pages](./023-privacy-compliance-pages.md) | AFK | 001 |

## Suggested build waves

**Wave 0 — API platform:** [api-001](./api/api-001-nestjs-bootstrap-config-shutdown.md) → api-002/003/004 → [api-005](./api/api-005-auth-guards-rate-limiting.md)

**Wave 1 — Foundation:** 001 → 002 → 003 → 004 → 023 → 021 → 022

**Wave 2 — Roster:** 005 → 006 → 007 → 008 → 020

**Wave 3 — Calendar & RSVP:** 009 → 010 → 011

**Wave 4 — Payments:** 012 → 013 → 014

**Wave 5 — Attendance & comms:** 015 → 016 → 017 → 018 → 019

## HITL issues (human setup required)

- **#014** — SMS provider account + Jordan sender ID
- **#018** — FCM/APNs project credentials
