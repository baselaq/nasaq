# Nasaq Phase 1 MVP — Product Requirements Document

**Status:** Ready for agent  
**Source:** `mvp.md` Sections 1–7 (resolved engineering decisions)  
**Last updated:** May 2026

---

## Problem Statement

Sports club administrators in Jordan — especially managers of multi-team clubs with 100+ members — run their operations across WhatsApp groups, Excel spreadsheets, paper sign-in sheets, and bank apps. They spend disproportionate time chasing late membership fees via manual CliQ transfers, lose visibility across teams, and cannot give coaches or parents a single reliable source of truth for schedules, attendance, or payment status.

Members (players and parents) have no lightweight way to RSVP, view fees, or confirm payments without installing yet another app — friction that keeps clubs stuck on informal channels.

---

## Solution

Nasaq is an Arabic-first club management platform built for Jordan. Phase 1 delivers:

1. **A single native mobile app (Expo)** for club admins and coaches — role-based UI in one install.
2. **Magic-link mobile web (Next.js)** for members/guardians — RSVP and pay via SMS links without accounts or passwords.
3. **Reference-based CliQ payment flow** with admin reconciliation — fits Jordan's banking habits without PSP onboarding on day one.
4. **Automated payment reminder SMS** plus copy-to-WhatsApp flows for events and announcements — works with existing WhatsApp habits instead of fighting them.
5. **Waitlist-gated launch** with Free and Standard tiers — self-serve upgrade request, manual ops confirmation.

The product replaces Excel + WhatsApp chaos for admins while keeping member friction near zero.

---

## User Stories

### Club admin — onboarding & setup

1. As a club admin, I want to sign up with my +962 phone number via OTP, so that I can access the app without remembering a password.
2. As a club admin, I want to create my club profile on first login, so that my teams and members belong to my organization.
3. As a club admin, I want to see a persistent onboarding checklist on my dashboard, so that I know the next steps to get value from Nasaq (create team → import roster → create event → invite coach).
4. As a club admin, I want to dismiss checklist items as I complete them, so that the dashboard reflects my progress without blocking exploration.
5. As a club admin, I want to customize my club name and basic settings, so that the app feels like my club's tool.
6. As a club admin, I want to request Standard tier upgrade in-app, so that I can unlock fees, attendance, and announcements when I'm ready to pay.
7. As a club admin on the Free tier, I want clear messaging when I hit limits (30 members, 1 team), so that I understand why an action is blocked and how to upgrade.

### Club admin — teams

8. As a club admin, I want to create and manage a flat list of teams (e.g. U-12, U-14, Seniors), so that I can organize my ~180 members by squad.
9. As a club admin, I want a multi-team switcher on the dashboard, so that I can filter views and actions by team quickly.
10. As a club admin, I want to assign coaches to one or more teams, so that each coach only sees their squads.
11. As a club admin, I want to invite a coach by entering their phone number, so that they receive an SMS and can log in with OTP to the same app.

### Club admin — roster

12. As a club admin, I want to create member profiles with name, DOB, contact phone, sport, team(s), and status, so that I have a complete digital roster.
13. As a club admin, I want to require a guardian phone number for minor members, so that SMS and magic links reach the parent responsible for youth players.
14. As a club admin, I want to bulk import members via CSV using a Nasaq template, so that I can migrate my existing Excel roster in one step.
15. As a club admin, I want to map columns from my existing spreadsheet when headers don't match the template, so that I don't have to reformat my file.
16. As a club admin, I want row-level validation errors on CSV import, so that I can fix bad rows without losing the entire upload.
17. As a club admin, I want to export my roster as CSV, so that I can share or backup member data.
18. As a club admin, I want to search and filter members by name, sport, team, and status, so that I can find anyone quickly in a 180-member club.
19. As a club admin, I want to assign a member to one or more teams, so that players on multiple squads appear correctly.
20. As a club admin, I want to set member status to Active, Inactive, or Pending, so that I can track registration lifecycle.
21. As a club admin, I want to generate a self-registration invite link, so that new members can submit their own details without me typing them.
22. As a club admin, I want to receive a push notification when someone self-registers, so that I can review and approve pending members promptly.

### Club admin — fees & payments

23. As a club admin, I want to create fee types (membership, registration, session), so that I can model different charges my club collects.
24. As a club admin, I want to assign fees to individual members or entire teams, so that I can bulk-invoice a squad for season registration.
25. As a club admin, I want each invoice to generate a CliQ payment page with club alias, amount, and unique reference code, so that parents know exactly what to pay and I can match bank transfers.
26. As a club admin, I want to copy a payment magic link to share via WhatsApp, so that I can nudge members outside automated SMS.
27. As a club admin, I want members to receive automated SMS payment reminders (7 days before, on due date, 3 days overdue), so that I spend less time chasing fees manually.
28. As a club admin, I want to see payment status per member as Unpaid, Pending confirmation, Paid, or Overdue, so that I have an accurate fee collection picture.
29. As a club admin, I want a pending payment confirmation queue on my dashboard, so that I can quickly review "I've paid" claims against my bank statement.
30. As a club admin, I want to confirm or reject a pending payment, so that the roster reflects reality after I verify the CliQ transfer.
31. As a club admin, I want to manually record cash or bank transfer payments, so that I can track offline payments not initiated through magic links.
32. As a club admin, I want a fees dashboard showing total collected, outstanding, and overdue amounts, so that I have real-time financial visibility.
33. As a club admin, I want to receive a push notification when a member marks "I've paid", so that I can confirm payments promptly.
34. As a club admin on the Free tier, I want fee features blocked with an upgrade prompt, so that tier limits are enforced consistently.

### Club admin — calendar & events

35. As a club admin, I want to create events (training, match, club event) assigned to specific teams or club-wide, so that the right members see relevant sessions.
36. As a club admin, I want to create recurring events by materializing instances (e.g. weekly × 8 weeks), so that I don't create every Tuesday training manually.
37. As a club admin, I want to edit a single event instance or an entire series, so that I can handle cancellations or schedule changes flexibly.
38. As a club admin, I want to add a location with a Google Maps link on events, so that members know where to go.
39. As a club admin, I want to copy an event RSVP magic link to share via WhatsApp, so that parents can confirm attendance without the app.
40. As a club admin, I want to see an RSVP summary (going / not going / maybe / no response) before each event, so that I know expected headcount.
41. As a club admin, I want to set or override RSVP on behalf of any member, so that I can record responses received via WhatsApp.
42. As a club admin, I want to receive a push notification when a member RSVPs via magic link, so that I stay informed without checking constantly.

### Club admin — attendance

43. As a club admin, I want to view attendance history per member, so that I can track participation over the season.
44. As a club admin, I want attendance records to lock 24 hours after an event ends, so that historical data stays stable.

### Club admin — announcements

45. As a club admin, I want to post one-way announcements to the entire club, a specific team, or selected members, so that official communications replace chaotic WhatsApp broadcasts.
46. As a club admin, I want announcements displayed in a newest-first feed, so that recent updates are easy to find.
47. As a club admin, I want to copy announcement text and link for WhatsApp sharing, so that members who haven't opened magic links still get the message.

### Club admin — dashboard & activity

48. As a club admin, I want my home screen to show total members, upcoming events, and outstanding fees, so that I have an operational snapshot on open.
49. As a club admin, I want quick actions for add member, record payment, and create event, so that common tasks are one tap away.
50. As a club admin, I want an activity feed showing recent payments, new members, and RSVPs, so that I see what changed since my last visit.
51. As a club admin, I want to use the app in Arabic or English, so that I can work in my preferred language.

### Coach — access & scope

52. As a coach, I want to log in with phone OTP to the same app as admins, so that I don't need a separate install.
53. As a coach, I want to see only my assigned teams, so that I'm not overwhelmed by the full club roster.
54. As a coach, I want to create and edit events for my assigned teams, so that I can schedule training without bothering the admin.
55. As a coach, I want to post announcements to my assigned teams, so that I can communicate location changes or reminders directly.
56. As a coach, I want to mark attendance from a roster list per session, so that I can log who showed up at training.
57. As a coach, I want attendance pre-populated from RSVP responses, so that I start from expected attendance and adjust.
58. As a coach, I want to set or override RSVP on behalf of members on my team, so that I can record WhatsApp replies in the system.
59. As a coach, I want to mark attendance offline when signal is poor at the pitch, so that I'm not blocked by connectivity.
60. As a coach, I want my offline attendance marks to sync when connectivity returns, so that records reach the server automatically.
61. As a coach, I want a clear error if my offline marks can't sync because the session is locked, so that I know to contact the admin.
62. As a coach, I want to receive push notifications for new events and announcements on my teams, so that I stay informed.
63. As a coach, I want to view roster for my teams in read-only mode, so that I know who is on my squad without editing member records.
64. As a coach, I want fee management and member CRUD blocked in my UI, so that admin retains control of roster and revenue data.

### Member / guardian — magic-link web

65. As a parent, I want to open an RSVP link from SMS or WhatsApp on my phone browser, so that I can respond without installing an app.
66. As a parent, I want to verify my identity with the last 4 digits of my phone number, so that forwarded links don't expose my child's data to strangers.
67. As a parent, I want to RSVP going / not going / maybe to an event, so that the coach knows if my child is attending.
68. As a parent, I want to open a payment link and see the CliQ alias, amount, and reference code, so that I can pay in my bank app correctly.
69. As a parent, I want to tap "I've paid" after completing a CliQ transfer, so that the club knows to expect my payment.
70. As a parent, I want payment reminder SMS with a magic link, so that I don't forget due fees.
71. As a parent of a minor, I want all SMS and links sent to my guardian phone, so that I — not my child — handle payments and RSVPs.
72. As a parent, I want the magic-link web UI in Arabic with RTL layout, so that the experience feels natural.

### Member / guardian — self-registration

73. As a prospective member, I want to open a club self-registration invite link, so that I can submit my details without admin data entry.
74. As a prospective member, I want my submission to enter Pending status until admin approval, so that the club controls who joins.

### Nasaq ops — internal

75. As a Nasaq ops admin, I want to search clubs and view member/team counts, so that I can monitor platform health.
76. As a Nasaq ops admin, I want to see a queue of pending Standard tier upgrade requests, so that I can confirm payment and unlock features.
77. As a Nasaq ops admin, I want to flip a club's plan tier with one action, so that upgrades are fast after CliQ payment verification.

### Waitlist — acquisition

78. As a prospective club admin, I want to submit my interest on a public landing page, so that I can request access to Nasaq.
79. As a Nasaq ops admin, I want to approve waitlist entries in batches, so that onboarding stays manageable.

### Cross-cutting — offline & performance

80. As an admin or coach, I want roster and upcoming events cached locally, so that I can view them without connectivity at remote fields.
81. As an admin or coach, I want a "last updated" indicator when offline, so that I know my data may be stale.
82. As an admin, I want all writes except coach offline attendance to require connectivity, so that data integrity is preserved.

### Cross-cutting — notifications

83. As an admin, I want native push notifications for operational events (RSVP, self-registration, pending payment, team events/announcements), so that I can act without opening the app constantly.
84. As a coach, I want a push reminder when an event's attendance lock is approaching (24h post-event), so that I submit attendance before the session closes.

### Cross-cutting — security & compliance

85. As a club admin, I want all data encrypted in transit and at rest, so that member PII is protected.
86. As a club admin, I want GDPR-aligned data handling with a published privacy policy, so that I can trust Nasaq with minors' data.

---

## Implementation Decisions

### Architecture overview

Monorepo with four deployable surfaces sharing a PostgreSQL database and Node API:

| Surface | Technology | Purpose |
| :------ | :--------- | :------ |
| Mobile app | Expo (React Native) | Admin + coach role-based UI |
| Magic-link web | Next.js (Arabic RTL) | Member RSVP, payment, self-registration |
| API | Node (NestJS or Fastify) | REST/JSON business logic, auth, webhooks |
| Ops panel | Next.js protected routes | Nasaq internal upgrade queue |

Hosting: EU region (e.g. AWS Frankfurt). TLS 1.2+ in transit. AES-256 at rest on managed Postgres.

### Deep modules

These modules encapsulate significant logic behind narrow, testable interfaces. Each is scoped by `club_id` unless noted.

#### 1. `auth-service`

**Responsibility:** Phone OTP for admin/coach; signed magic-link token issuance and verification.

**Interface (conceptual):**
- `send-otp(phone: E164Phone): Result<void>`
- `verify-otp(phone, code): Result<SessionToken>`
- `issue-magic-token(payload: MagicTokenPayload, ttl: Duration): SignedToken`
- `verify-magic-token(token): Result<MagicTokenPayload>`
- `verify-phone-last-four(token, lastFour): Result<void>`

**Decisions:**
- No passwords anywhere in Phase 1.
- Session tokens are JWT or opaque server-side sessions with club + role claims.
- Magic token payload: `{ member_id, action_type, action_id, club_id, exp }`.
- TTL defaults: 72h RSVP, 7d payment.

#### 2. `rbac-service`

**Responsibility:** Role and team-scoped permission checks.

**Interface:**
- `can(user, action, resource): boolean`
- `assigned-team-ids(user): TeamId[]`

**Decision — permission matrix:**

| Action | Admin | Coach |
| :----- | :---- | :---- |
| Member CRUD | ✓ all teams | ✗ |
| Fee CRUD / confirm | ✓ | ✗ |
| Event CRUD | ✓ all teams | ✓ assigned teams |
| Announcement post | ✓ club/team/selected | ✓ assigned teams |
| Attendance mark | ✓ | ✓ assigned teams |
| RSVP override | ✓ | ✓ assigned teams |
| Coach invite | ✓ | ✗ |
| Club settings | ✓ | ✗ |

#### 3. `subscription-gating`

**Responsibility:** Enforce Free vs Standard tier limits and feature flags.

**Interface:**
- `can-add-member(club): Result<void>`
- `can-add-team(club): Result<void>`
- `feature-enabled(club, feature): boolean`

**Tier rules:**

| Feature | Free | Standard |
| :------ | :--- | :------- |
| Max members | 30 | unlimited |
| Max teams | 1 | 5 |
| Roster + calendar | ✓ | ✓ |
| Fees | ✗ | ✓ |
| Attendance | ✗ | ✓ |
| Announcements | ✗ | ✓ |

Returns structured errors with upgrade CTA metadata for UI.

#### 4. `member-roster`

**Responsibility:** Member CRUD, team assignment, guardian routing, CSV import/export, self-registration.

**Interface:**
- `create-member(club, input): Member`
- `import-csv(club, rows, column-map?): ImportResult`
- `export-csv(club, filters?): CSV`
- `resolve-notification-phone(member): E164Phone` — returns `guardian_phone` if minor, else `contact_phone`

**Schema (core):**
- `members`: id, club_id, name, dob, contact_phone, guardian_phone (nullable), sport, status (active|inactive|pending), created_at
- `member_teams`: member_id, team_id (many-to-many)
- Minor rule: if `age(dob) < 18` then `guardian_phone` required on create/update.

**CSV import:**
- Default Nasaq template columns.
- Optional column mapper step.
- Per-row validation; partial success returns `{ imported, errors[] }`.

#### 5. `fee-billing`

**Responsibility:** Fee types, invoice assignment, payment state machine, CliQ reference generation.

**Interface:**
- `create-fee-type(club, input): FeeType`
- `assign-fee(fee_type, targets: MemberId[] | TeamId): Invoice[]`
- `transition(invoice_id, event): Result<Invoice>`

**Payment state machine (from resolved decisions):**

```
unpaid ──member-marked-paid──► pending_confirmation ──admin-confirmed──► paid
   │                                    │
   │                                    └──admin-rejected──► unpaid
   └──past-due-date──► overdue
paid (terminal)
```

- `member-marked-paid` only via magic-link web.
- `admin-confirmed` / `admin-rejected` / manual cash record via admin app.
- Overdue is computed from `due_date` when status is `unpaid`.

**CliQ pay page data:** `{ club_cliq_alias, amount_jod, reference_code, invoice_id }` — reference is unique per invoice, searchable by admin.

#### 6. `payment-reminder-scheduler`

**Responsibility:** Schedule and dispatch SMS reminders per invoice.

**Interface:**
- `schedule-reminders(invoice): void`
- `process-due-reminders(now): ReminderBatch`

**Cadence:** T-7 days, due date, T+3 overdue (only if still unpaid/overdue).

Idempotent: each `(invoice_id, reminder_type)` sent at most once.

#### 7. `event-calendar`

**Responsibility:** Event CRUD, materialized recurrence, RSVP management.

**Interface:**
- `create-event(club, input): Event`
- `create-recurring-series(club, input, repeat: Weekly×N): Event[]`
- `update-series(series_id, scope: one|future|all, patch): Event[]`
- `set-rsvp(event_id, member_id, status, actor): Rsvp`

**RSVP statuses:** `going | not_going | maybe | no_response` (default for new assignments).

**Recurrence:** Materialized rows sharing `series_id`. No RRULE engine in Phase 1.

#### 8. `attendance-service`

**Responsibility:** Session attendance, RSVP pre-population, offline sync rules, lock enforcement.

**Interface:**
- `get-session-roster(event_id): AttendanceRow[]` — pre-populated from RSVP (`going` → present suggestion)
- `mark-attendance(event_id, member_id, status, actor, client_timestamp): Result<void>`
- `sync-offline-batch(coach_id, marks[]): SyncResult`
- `is-session-locked(event_id, now): boolean` — true if `now > event.end + 24h`

**Sync rules (from resolved decisions):**
- While session open: last-write-wins by `client_timestamp`.
- After lock: reject with `{ code: session_locked, dropped_count }`.
- Offline queue lives on device; API is idempotent per `(event_id, member_id)`.

#### 9. `announcement-feed`

**Responsibility:** One-way announcements with audience targeting.

**Interface:**
- `post(club, author, audience: club|team|members[], body): Announcement`
- `list(club, filters, pagination): Announcement[]`
- `build-share-payload(announcement): { text, magic_link? }` — for WhatsApp copy

No attachments in Phase 1. Newest first ordering.

#### 10. `notification-dispatcher`

**Responsibility:** Route notifications to SMS provider or FCM/APNs.

**Interface:**
- `send-sms(phone, template, vars): Result<void>`
- `send-push(user_id, payload): Result<void>`

**Routing rules:**
- Payment reminders → SMS to `resolve-notification-phone(member)`.
- Admin/coach operational events → push (see user stories §83–84).
- Events/announcements to members → no automated dispatch; app exposes copy-to-WhatsApp only.

#### 11. `magic-link-gateway`

**Responsibility:** Next.js API routes / server actions backing magic-link pages.

**Flows:**
- RSVP page: verify token → verify last-4 → show event → submit RSVP.
- Payment page: verify token → verify last-4 → show CliQ details → "I've paid" action.
- Self-registration page: club invite token → form → create pending member.

All pages Arabic-only, RTL.

#### 12. `activity-feed`

**Responsibility:** Aggregate recent club events for dashboard.

**Interface:**
- `list(club, limit): ActivityItem[]`

**Sources:** payment status changes, new members, RSVPs, self-registrations, announcements. Denormalized or query across domain tables.

#### 13. `ops-console`

**Responsibility:** Nasaq internal tools.

**Interface:**
- `search-clubs(query): ClubSummary[]`
- `list-upgrade-requests(status): UpgradeRequest[]`
- `approve-upgrade(club_id, plan): void`

Protected by `is_nasaq_admin` on user record. Not club-scoped.

#### 14. `offline-cache` (mobile client module)

**Responsibility:** Local persistence for read-only roster/events; offline attendance queue.

**Interface:**
- `cache-roster(club_id, members[]): void`
- `cache-events(club_id, events[]): void`
- `queue-attendance-mark(mark): void`
- `flush-attendance-queue(): SyncResult`

Uses device storage (AsyncStorage or SQLite). Shows stale banner with `cached_at` timestamp.

### API contract conventions

- REST JSON under `/v1/`.
- Auth header: `Authorization: Bearer <session_token>` for mobile.
- Magic-link actions: token in query param, last-4 in POST body.
- All club-scoped endpoints require `club_id` from session; RBAC enforced server-side.
- Errors: `{ error: { code, message, metadata? } }` with stable codes (`tier_limit_reached`, `session_locked`, `guardian_required`, etc.).
- Pagination: cursor-based `{ data, next_cursor }`.
- Timestamps: ISO 8601 UTC; display in Asia/Amman (UTC+3) on clients.

### Core schema entities

| Entity | Key relationships |
| :----- | :---------------- |
| `clubs` | plan (free\|standard), cliq_alias, settings |
| `users` | phone (unique), is_nasaq_admin |
| `club_memberships` | user_id, club_id, role (admin\|coach) |
| `coach_team_assignments` | user_id, team_id |
| `teams` | club_id, name |
| `members` | club_id; M:N teams |
| `fee_types` | club_id |
| `invoices` | member_id, fee_type_id, status, due_date, reference_code |
| `events` | club_id, team_id?, series_id?, start, end, location, maps_url |
| `rsvps` | event_id, member_id, status |
| `attendance_records` | event_id, member_id, status, marked_by, client_timestamp |
| `announcements` | club_id, author_id, audience_type, audience_ref |
| `upgrade_requests` | club_id, status (pending\|approved\|rejected) |
| `waitlist_entries` | name, phone, club_name, status |
| `sms_log` | invoice_id?, phone, template, sent_at (idempotency audit) |
| `push_devices` | user_id, platform, token |

`club_id` on all tenant tables. Index on `(club_id, ...)` for all list queries.

### Mobile app structure

- Single Expo app; post-login route by role from `club_memberships.role`.
- Admin tabs: Dashboard, Roster, Fees, Calendar, Announcements, Settings.
- Coach tabs: Dashboard, Calendar, Attendance, Announcements (team-scoped).
- Shared: team switcher component, offline banner, i18n (ar/en).
- Push: register FCM/APNs token on login; store in `push_devices`.

### Waitlist & club creation flow

1. Public landing → waitlist form → `waitlist_entries` (pending).
2. Ops approves → sends invite SMS with signup deep link.
3. Admin OTP signup → create club (free tier) → dashboard checklist.

---

## Testing Decisions

### What makes a good test

- Test **observable behavior** through public module interfaces — not internal implementation or UI component structure.
- Prefer pure function tests for domain logic; integration tests for API endpoints against a test Postgres instance.
- Use fixed clocks for time-dependent logic (reminder scheduling, session lock, overdue).
- No snapshot tests of UI in Phase 1; focus on domain modules.

### Modules to test (priority order)

| Module | Rationale | Test type |
| :----- | :-------- | :-------- |
| `fee-billing` (state machine) | Money status transitions; regression is costly | Unit |
| `subscription-gating` | Tier limits block revenue leakage | Unit |
| `rbac-service` | Security boundary between admin/coach | Unit |
| `attendance-service` (sync + lock) | Offline conflict rules are subtle | Unit |
| `payment-reminder-scheduler` | Cadence + idempotency | Unit |
| `event-calendar` (recurrence materialization) | Series edit scopes | Unit |
| `member-roster` (CSV import + minor/guardian rule) | Data quality on bulk import | Unit |
| `auth-service` (magic token + expiry) | Security gate for member actions | Unit |
| API integration (auth → roster → fee → RSVP flow) | End-to-end happy path | Integration |

### Prior art

Greenfield codebase — no existing test patterns. Establish convention: domain modules in `packages/domain/` with co-located `*.test.ts`; API integration tests in `apps/api/test/` using test database + seed fixtures.

### Modules explicitly not unit-tested in Phase 1

- `notification-dispatcher` — thin wrapper over SMS/push providers; mock in integration tests.
- `ops-console` — low traffic internal UI; manual QA sufficient for MVP.
- `offline-cache` — device-specific; covered by manual QA on mid-range Android.

---

## Out of Scope

- Full member/parent native app
- Two-way chat or WhatsApp Business API integration
- Automated CliQ reconciliation via PSP (Stripe, Adyen, local fintech)
- Installment / recurring payment plans and auto-receipts
- Payment processing revenue cut (1–1.5%) — requires automated reconciliation
- Hijri calendar display
- Announcement attachments (PDF, image)
- Photo upload on member profiles
- Attendance rate % per player per month
- Absence alerts (3+ missed sessions)
- Read receipts on announcements
- iCal / Google Calendar sync export
- Financial report export (monthly, annual)
- Multi-club switcher UI (schema supports; UI deferred)
- Nested org tree (360Player-style hierarchy)
- In-app subscription billing (App Store / card)
- GDPR data export/delete self-service portal (policy only in Phase 1)
- English magic-link web UI

---

## Further Notes

### Success metrics (from PRD)

Track against Section 2 KPIs: 20 paying clubs, 500 active members, 60% on-time fee collection, 80% roster digitisation, NPS ≥40, churn <5%.

### Competitive positioning

Nasaq Phase 1 intentionally diverges from 360Player: Jordan-native CliQ, magic-link member access, WhatsApp-compatible notification model, and manual payment reconciliation. Guardian phone fields should schema-support future promotion to first-class parent accounts without migration.

### Open defaults (safe to decide during build)

- Magic-link TTL: 72h RSVP, 7d payment (recommended in `mvp.md` §7.6).
- Offline cache window: 14 days of events.
- Minor age threshold: 18 years from DOB.

### Issue tracker

No project issue tracker or `ready-for-agent` triage label vocabulary is configured in this repository. This PRD is published as `prd.md` at the repo root. To track in GitHub Issues, create an issue from this document and label `ready-for-agent`.
