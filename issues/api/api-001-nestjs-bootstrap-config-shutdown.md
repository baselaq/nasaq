---
title: NestJS bootstrap + validated config + graceful shutdown
labels: ready-for-agent, api-platform
type: AFK
issue: api-001
---

## Parent

Phase 1 MVP PRD — `prd.md` · Supersedes the Fastify portion of #001

## What to build

Replace the existing Fastify scaffold in `apps/api` with a NestJS application organized by **feature modules**, not technical layers.

Deliver a bootable NestJS app with:

- **Feature module layout:** `src/health/`, `src/shared/`, `src/app.module.ts` — each feature owns its module, controller, and providers. No flat `controllers/` or `services/` folders at the root.
- **Validated configuration:** `@nestjs/config` with namespaced config (`app`, `database`) and a Joi validation schema. App fails fast at startup when required env vars are missing or invalid. No scattered `process.env` reads in services.
- **API versioning prefix:** All routes under `/v1` (global prefix).
- **Graceful shutdown:** Enable NestJS shutdown hooks; drain in-flight HTTP requests on `SIGTERM`/`SIGINT` before exit.
- **Backward-compatible health stub:** `GET /v1/health` returns `{ "status": "ok" }` so existing smoke tests and README instructions keep working until api-002 adds Terminus probes.

Remove Fastify dependencies once NestJS parity is verified. Keep Vitest as the test runner; add `@nestjs/testing` bootstrap helper stub for later slices.

## Acceptance criteria

- [ ] `pnpm --filter @nasaq/api dev` starts a NestJS server on configurable `PORT` (default 3000)
- [ ] `GET /v1/health` returns 200 `{ "status": "ok" }`
- [ ] App refuses to start when required env vars (e.g. `DB_HOST`) are missing — clear validation error logged
- [ ] Source tree uses feature modules (`health/`, `shared/`) — no layer-based root folders
- [ ] `SIGTERM` triggers graceful shutdown without dropping in-flight requests abruptly
- [ ] Fastify removed from `@nasaq/api` dependencies
- [ ] Existing health smoke test updated and passing against NestJS

## Blocked by

None — can start immediately
