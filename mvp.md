# Nasaq — MVP (Phase 1) Requirements Document

This document extracts all Phase 1 (MVP) scope, features, goals, and non-functional requirements from the Nasaq Product Requirements Document (v1.0, May 2026). It serves as the definitive reference for the initial engineering build.

---

## 1. Executive Summary & Context

Nasaq is an Arabic-first, mobile-native club management platform built specifically for sports clubs in Jordan and the wider MENA region. The MVP focuses on replacing the patchwork of WhatsApp groups, paper rosters, and Excel spreadsheets with a single digital hub for club administrators.

**The Vision:** To become the operating system for every sports club in Jordan—running rosters, revenue, and relationships.

---

## 2. MVP Goals & Success Metrics

### Business & Product Goals

- Acquire **20 paying clubs** within 6 months of launch.
- Reach **500 active members** (players + coaches) on the platform within 6 months.
- Reduce admin time spent on manual tasks (rosters, fee chasing, scheduling) by **60%**.
- Give every club a real-time view of membership status and fee collection.

### Key Performance Indicators (MVP Targets)

| Metric                   | Definition                 | MVP Target |
| :----------------------- | :------------------------- | :--------- |
| **Paying clubs**         | Clubs on a paid plan       | 20         |
| **Weekly active admins** | Admins logging in ≥1x/week | 70%        |
| **Fee collection rate**  | Fees paid on time via app  | 60%        |
| **Roster digitisation**  | % of club members in app   | 80%        |
| **NPS (admins)**         | Net Promoter Score         | $\ge40$    |
| **Churn rate**           | Clubs cancelling per month | < 5%       |

---

## 3. Target Users & Personas (MVP)

### Primary User: Club Admin / Manager (e.g., Ahmad, 34 — Amman)

- **Responsibility:** Manages multiple teams, ~180 members.
- **Current Tools:** WhatsApp groups, Excel for fees, Google Calendar, paper sign-in sheets.
- **Top Pains:** Chasing late payments, losing track of registrations, zero cross-team visibility.
- **Motivation:** Look professional, reduce admin chaos, save time.
- **Tech Comfort:** Smartphone daily user, non-technical.

### Secondary Users

- **Coach:** Needs quick attendance marking and structured team communication.
- **Player:** Needs to view schedules, confirm attendance (RSVP), and see due fees.
- **Parent:** Needs visibility into their child's schedule and seamless fee payment.

---

## 4. MVP Functional Requirements (Phase 1)

Engineering must focus **exclusively** on Phase 1 features for the initial build. Communication features are strictly one-way announcements in this phase; full WhatsApp integrations and two-way chats are deferred to Phase 2.

### F1: Member & Player Roster Management

_The foundation of the platform. Admins must be able to build and manage a complete digital roster._

| Requirement                                                        | Priority | Phase |
| :----------------------------------------------------------------- | :------- | :---- |
| Admin can create member profiles (name, DOB, contact, sport, team) | **Must** | MVP   |
| Bulk import members via CSV upload                                 | **Must** | MVP   |
| Assign members to one or more teams/groups                         | **Must** | MVP   |
| Track member status: Active / Inactive / Pending                   | **Must** | MVP   |
| Search and filter roster by name, sport, team, status              | **Must** | MVP   |
| Export roster as PDF or CSV                                        | _Should_ | MVP   |
| Member self-registration via invite link                           | _Should_ | MVP   |
| Photo upload per member profile                                    | _Could_  | MVP   |

### F2: Fee & Payment Tracking

_Streamlining the highest-friction task for Jordanian club admins by supporting CliQ and manual cash recording._

| Requirement                                                    | Priority | Phase |
| :------------------------------------------------------------- | :------- | :---- |
| Admin can create fee types (membership, registration, session) | **Must** | MVP   |
| Assign fees to individual members or entire teams              | **Must** | MVP   |
| Track payment status: Paid / Unpaid / Overdue per member       | **Must** | MVP   |
| Manual payment recording (cash/bank transfer) as a fallback    | **Must** | MVP   |
| CliQ payment link generation per invoice                       | **Must** | MVP   |
| Automated payment reminder notifications                       | **Must** | MVP   |
| Dashboard: total collected, outstanding, overdue summary       | **Must** | MVP   |
| Installment / recurring payment plans                          | _Should_ | MVP   |
| Receipts auto-sent to member on payment                        | _Should_ | MVP   |
| Financial report export (monthly, annual)                      | _Could_  | MVP   |

### F3: Club Calendar & Event Scheduling

_A shared calendar visible to admins, coaches, and players, managing training, matches, and RSVPs._

| Requirement                                                 | Priority | Phase |
| :---------------------------------------------------------- | :------- | :---- |
| Admin/coach can create events (training, match, club event) | **Must** | MVP   |
| Events assigned to specific teams or club-wide              | **Must** | MVP   |
| Members receive push notification for new events            | **Must** | MVP   |
| RSVP: going / not going / maybe per event per member        | **Must** | MVP   |
| Admin sees RSVP summary before each event                   | **Must** | MVP   |
| Recurring event support (e.g., training every Tuesday)      | **Must** | MVP   |
| Location field with Google Maps link                        | _Should_ | MVP   |
| iCal / Google Calendar sync export                          | _Could_  | MVP   |

### F4: Attendance Tracking

_Enables coaches to log and track attendance seamlessly inside the platform._

| Requirement                                              | Priority | Phase |
| :------------------------------------------------------- | :------- | :---- |
| Coach marks attendance per session from roster list      | **Must** | MVP   |
| Attendance pre-populated from RSVP responses             | **Must** | MVP   |
| Attendance history per member visible to admin           | **Must** | MVP   |
| Attendance rate % per player per month                   | _Should_ | MVP   |
| Absence alert: notify admin if player misses 3+ sessions | _Could_  | MVP   |

### F5: Announcements & Notifications

_Replaces chaotic WhatsApp broadcast lists for structured, official communications. One-way only in MVP._

| Requirement                                                        | Priority | Phase |
| :----------------------------------------------------------------- | :------- | :---- |
| Admin can post announcements to club, team, or selected members    | **Must** | MVP   |
| Push notification delivered to members' phones on new announcement | **Must** | MVP   |
| Announcements visible in a feed (newest first)                     | **Must** | MVP   |
| Attachment support (PDF, image) on announcements                   | _Should_ | MVP   |
| Read receipts: admin sees who has read the announcement            | _Could_  | MVP   |

### F6: Admin Dashboard

_The central home screen giving admins instant operational insights and shortcuts._

| Requirement                                                   | Priority | Phase |
| :------------------------------------------------------------ | :------- | :---- |
| Home screen: total members, upcoming events, outstanding fees | **Must** | MVP   |
| Quick actions: add member, record payment, create event       | **Must** | MVP   |
| Multi-team switcher (for clubs with multiple teams)           | **Must** | MVP   |
| Activity feed: recent payments, new members, RSVPs            | _Should_ | MVP   |

---

## 5. Non-Functional Requirements (MVP)

### 5.1 Localisation & Context

- **Language:** Arabic (RTL) as the default layout and language; English as secondary. Full RTL layout support across the app.
- **Currency:** Jordanian Dinar (JOD) as primary. All fee inputs and displays must be in JOD.
- **Payments:** CliQ integration as the primary payment rail, backed by manual cash/bank transfer recording.
- **Date & Time:** Jordan timezone default (UTC+3). Provide a Hijri calendar display option alongside the Gregorian calendar.
- **Phone Numbers:** Default to Jordan country prefix (+962) with WhatsApp number validation on profiles.

### 5.2 Performance & Technical Targets

- **App Launch Time:** < 2 seconds on mid-range Android devices (the primary target segment in Jordan).
- **API Response Time:** < 500ms for all core admin actions.
- **Offline Mode:** Roster and upcoming events must be viewable without connectivity.
- **Push Notifications:** Delivered within 60 seconds of the trigger event.

### 5.3 Security & Privacy

- **Data Encryption:** All data encrypted in transit (TLS 1.2+) and at rest (AES-256).
- **Access Control:** Strict role-based permissions (Admin > Coach > Player/Parent).
- **Compliance:** GDPR-aligned data handling to ensure compliance readiness.

---

## 6. MVP Monetization Strategy

The initial MVP will offer the first two layers of the revenue model to reduce switching friction from zero-cost WhatsApp setups:

1. **Free Tier (0 JOD/month):** Up to 30 members, 1 team, basic roster + calendar. Targeted at small community clubs.
2. **Standard Tier (25–40 JOD/month):** Unlimited members, 5 teams, fees + attendance + announcements. Targeted at mid-size clubs.
3. **Payment Processing Revenue:** Nasaq takes a **1–1.5% cut** on all fees collected via CliQ through the platform. This scales invisibly with club payment volume.

---

## 7. Resolved Engineering Decisions

This section records product and engineering decisions resolved during MVP planning (May 2026). It **supersedes conflicting items in Sections 4–6** where noted. Sections 1–6 remain the source PRD; this section is the definitive build brief.

### 7.1 Product Shape & Launch

| Area | Decision |
| :--- | :------- |
| **Launch users** | Admin + coach native app only. No member/parent app in Phase 1. |
| **Member access** | Magic-link mobile web (Next.js, Arabic-only, RTL). No install, no password. |
| **App delivery** | Single Expo (React Native) app with role-based UI (Admin vs Coach). |
| **Tenancy** | One club per admin in UI. Database is multi-tenant (`club_id` on all records) from day one. |
| **Go-to-market** | Waitlist + approval. Public landing page captures interest; clubs onboarded in batches (~5). |
| **Team structure** | Flat team list with multi-team switcher (not a nested org tree). Coaches can be assigned to multiple teams. |

### 7.2 Roles & Permissions

| Role | Phase 1 scope |
| :--- | :------------ |
| **Admin** | Full club ops: roster CRUD, fees, settings, coach invites, all teams. |
| **Coach (team operator)** | Assigned teams only — create/edit events, post team announcements, mark attendance, override RSVP. No fees, no member CRUD, no club settings. |

Coach invite flow: admin enters coach phone → invite SMS → phone OTP → coach role in same app.

### 7.3 Member & Guardian Model

- Member profile fields: name, DOB, contact phone, sport, team(s), status (Active / Inactive / Pending).
- **`guardian_phone` required for minors** (derived from DOB). SMS and magic links route to guardian for youth players.
- No separate guardian entity or parent accounts in Phase 1. Schema should allow promotion to first-class guardian accounts in Phase 2.
- RSVP states: **going / not going / maybe / no response**.
- Admin and coach can set or override RSVP on behalf of any member on the event's team(s).

### 7.4 Payments (CliQ)

Reference-based manual reconciliation — no PSP webhooks in Phase 1.

| Step | Behaviour |
| :--- | :-------- |
| Invoice created | System generates CliQ pay page: club alias, amount, unique reference code. |
| Member pays | Pays in bank app using alias + reference. |
| Member confirms | Taps **"I've paid"** on magic link → status becomes **Pending confirmation**. |
| Admin confirms | Reviews bank statement / reference → marks **Paid**, or rejects back to **Unpaid**. |
| Cash / transfer | Admin records manually (existing Must requirement). |

**Payment statuses:** Unpaid → Pending confirmation → Paid (+ Overdue).

**Deferred:** installment plans, auto-receipts, PSP integration, 1–1.5% processing cut (requires automated CliQ reconciliation — Phase 2).

**Payment reminder SMS cadence (default):** 7 days before due date, on due date, 3 days overdue if still unpaid.

### 7.5 Notifications

Overrides PRD "push to members" requirements in F3 and F5 for Phase 1.

| Audience | Channel | Triggers |
| :------- | :------ | :------- |
| **Members — payments** | Automated SMS with magic link | Reminder cadence (see §7.4) |
| **Members — events & announcements** | Manual WhatsApp | Admin/coach copies message + link from app |
| **Admin / coach** | Native push (FCM/APNs) | New RSVP, self-registration via invite link, payment pending confirmation, new event on assigned team, team announcement, attendance lock reminder (24h post-event) |

Member-facing "push" in the original PRD is reinterpreted as SMS (payments) or manual WhatsApp share (events/announcements) until a member app ships.

### 7.6 Magic-Link Security

- Scoped, expiring signed token in URL (`member_id` + `action_id` + expiry).
- **Last 4 digits of contact phone** required before any action (RSVP, pay, view fees).
- Suggested TTL defaults: 72h for RSVP links, 7 days for payment links.

### 7.7 Calendar, RSVP & Attendance

- **Recurring events:** Materialized instances. Admin picks repeat pattern (e.g. weekly × N weeks); system generates separate event records. Edit one instance or whole series.
- **Attendance pre-populated from RSVP.** Coach marks attendance from roster list per session.
- **Offline mode:**
  - Read-only local cache: roster + upcoming events (e.g. next 14 days).
  - Coaches can queue attendance marks offline; all other writes require connectivity.
  - Sync rule: last-write-wins while session is open; hard lock 24h after event ends. Stale offline queue items for locked sessions are dropped with user-visible error.

### 7.8 Communication

- One-way announcements only (club / team / selected members). Newest-first feed.
- Coaches can post announcements to assigned teams only.
- **Deferred:** two-way chat, read receipts, announcement attachments (PDF/image).

### 7.9 Feature Scope — Build vs Defer

**Ship (Must + selected Should):**

| Feature | Source |
| :------ | :----- |
| All F1 Must items | §4 |
| CSV export | F1 Should |
| Member self-registration via invite link | F1 Should |
| All F2 Must items (with Pending confirmation status added) | §4, §7.4 |
| All F3 Must items (member notification via manual WhatsApp) | §4, §7.5 |
| Google Maps link on events | F3 Should |
| All F4 Must items | §4 |
| F5 Must items except member push (manual WhatsApp instead) | §4, §7.5 |
| All F6 Must items + activity feed | §4 |

**Defer to post-MVP:**

- Installment / recurring payment plans, auto-receipts (F2 Should)
- Attendance rate % (F4 Should)
- Announcement attachments (F5 Should)
- Photo upload, financial report export, iCal sync, absence alerts, read receipts (Could items)
- Hijri calendar display (§5.1 — Gregorian only at launch)
- Full member/parent native app
- Two-way chat / WhatsApp integration (Phase 2)
- Automated CliQ reconciliation via PSP

### 7.10 Auth

| User type | Method |
| :-------- | :----- |
| Admin / coach | +962 phone OTP. No passwords. |
| Member / guardian | No account. Magic links + phone last-4 verification only. |

### 7.11 Monetization & Ops

| Tier | Limits |
| :--- | :----- |
| **Free (0 JOD/month)** | 30 members, 1 team, roster + calendar only (F1 + F3). |
| **Standard (25–40 JOD/month)** | Unlimited members, 5 teams, fees + attendance + announcements (F2, F4, F5). |

- In-app **Upgrade** CTA → club pays Nasaq via CliQ/bank transfer → Nasaq ops manually confirms → plan unlocked.
- Feature flags and member/team caps enforced strictly in software.
- **Internal ops panel** (protected Next.js routes): club search, pending upgrade queue, one-click plan flip, member/team counts. Requires `is_nasaq_admin` flag on user record.

### 7.12 Stack & Infrastructure

| Layer | Technology |
| :---- | :--------- |
| Mobile | Expo (React Native) |
| Magic-link web | Next.js (Arabic, RTL) |
| API | Node (NestJS or Fastify) |
| Database | PostgreSQL |
| Hosting | EU region (e.g. AWS Frankfurt). Privacy policy + DPA template for clubs. |
| Push | FCM (Android) + APNs (iOS) for admin/coach app |

### 7.13 Localisation

| Surface | Languages |
| :------ | :-------- |
| Admin / coach app | Arabic (default, RTL) + English toggle |
| Magic-link web | Arabic only |
| Dates | Gregorian only at launch. Jordan timezone (UTC+3). Hijri deferred. |
| Currency | JOD |

### 7.14 Onboarding & CSV Import

- **Admin onboarding:** Empty dashboard with persistent **Get started** checklist (create team → import roster → create event → invite coach). Not a forced wizard.
- **CSV import:** Nasaq downloadable template as default path. Optional column mapper for clubs with existing spreadsheets. Row-level validation errors on upload.

### 7.15 Competitive Positioning (vs 360Player)

Nasaq is not a 360Player clone. Key differentiators for Jordan MVP:

- Arabic-first, CliQ-native, works **with** WhatsApp rather than replacing it entirely.
- Lighter member adoption (magic links vs full parent/player app accounts).
- Manual payment reconciliation until PSP volume justifies automated CliQ webhooks.
- Self-serve tier upgrade with Jordan-appropriate billing (vs 360Player's sales-led Stripe/Adyen onboarding).

Guardian linking should be designed so `guardian_phone` fields can evolve into first-class parent accounts (360Player-style Relationship Manager) in Phase 2 without a schema migration.
