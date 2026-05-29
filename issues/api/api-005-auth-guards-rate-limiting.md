---
title: Auth guards + JWT tokens + rate limiting + club tenancy
labels: ready-for-agent, api-platform
type: AFK
issue: api-005
---

## Parent

Phase 1 MVP PRD — `prd.md` · Unblocks #002 Admin phone OTP login

## What to build

Ship the auth/authorization platform that #002 and all club-scoped endpoints will plug into.

Deliver an `auth` feature module and shared guards:

- **JWT module:** `@nestjs/jwt` + `@nestjs/passport` configured via ConfigModule. Access token payload includes `sub` (user id), `club_id`, `role` (`admin` | `coach` | `nasaq_admin`). Secret and TTL from env; no secrets in code.
- **AuthGuard:** Validates Bearer token on protected routes. Missing/invalid token → 401 with Nasaq error shape (api-003).
- **RolesGuard + `@Roles()` decorator:** Declarative role checks. Coach hitting admin-only route → 403 `forbidden`.
- **Club tenancy guard:** Ensures route `club_id` (param or inferred from token) matches token `club_id`. Prevents cross-club data access.
- **`@CurrentUser()` param decorator:** Injects authenticated user context into controllers.
- **Rate limiting:** `@nestjs/throttler` with stricter limits on future auth endpoints (e.g. 5 OTP requests / 15 min per phone IP). Global default for read endpoints can be relaxed.
- **Public route decorator:** `@Public()` to skip AuthGuard on health and OTP send/verify routes.
- **Injection tokens:** `JwtService` wrapper or token provider interface so #002 OTP flow can issue tokens without coupling to Passport internals.

Include a stub protected route `GET /v1/me` returning `{ userId, clubId, role }` to prove the guard chain end-to-end with a test-signed token.

OTP send/verify implementation is **out of scope** — that is #002. This issue only ships the guard/token infrastructure.

## Acceptance criteria

- [ ] Valid JWT returns 200 on stub `GET /v1/me` with correct claims
- [ ] Missing token returns 401 `{ error: { code: "unauthorized", ... } }`
- [ ] Wrong role returns 403 `{ error: { code: "forbidden", ... } }`
- [ ] Token with `club_id=A` cannot access resources scoped to `club_id=B`
- [ ] `@Public()` routes (health, future OTP) skip authentication
- [ ] Throttler active globally; auth-route limit config documented for #002
- [ ] Guards and decorators covered by unit tests via `@nestjs/testing`
- [ ] Supertest e2e proves 401/403/200 paths on stub route

## Blocked by

- api-003 Global error filter + validation + response serialization
- api-004 Postgres + migrations + repository pattern
