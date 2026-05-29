---
title: Admin phone OTP login + club creation
labels: ready-for-agent
type: AFK
issue: 002
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

End-to-end admin authentication and club bootstrap. A new user opens the mobile app, enters a +962 phone number, receives an OTP via SMS (mock/stub provider acceptable in dev), verifies the code, and creates their club profile (name, basic settings). On success they receive a session token with admin role and land on the dashboard.

Schema: `users` (phone unique), `clubs` (plan default `free`, name, settings), `club_memberships` (user_id, club_id, role `admin`).

Auth module: `send-otp`, `verify-otp` returning session JWT or opaque token with club + role claims. No passwords.

Mobile: login screen → OTP screen → club creation form (first login only) → authenticated home.

## Acceptance criteria

- [ ] Admin can request OTP for a +962 phone number
- [ ] Admin can verify OTP and receive a valid session token
- [ ] First login prompts club creation; subsequent logins skip to dashboard
- [ ] New club is created on free tier with admin membership
- [ ] Unauthenticated requests to club-scoped endpoints return 401
- [ ] OTP flow works with a dev/mock SMS provider; production provider configurable via env

## Blocked by

- #001 Monorepo scaffold + domain test harness
- [api-005 Auth guards + JWT tokens + rate limiting + club tenancy](./api/api-005-auth-guards-rate-limiting.md)
