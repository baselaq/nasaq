---
title: Monorepo scaffold + domain test harness
labels: ready-for-agent
type: AFK
issue: 001
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Bootstrap the Nasaq monorepo with four deployable surfaces and a shared domain package. An agent should be able to clone, install, run migrations against local Postgres, and hit a health-check endpoint on each surface.

Deliverables:

- **Mobile:** Expo app shell with a placeholder screen and navigation stub.
- **API:** Node (NestJS) app with `/v1/health` — see [`issues/api/`](./api/README.md) for the full platform breakdown (config, errors, DB, auth). Fastify scaffold may exist temporarily until api-001 lands.
- **Web:** Next.js app shell (will host magic-link pages and ops panel later) with a placeholder route.
- **Database:** PostgreSQL migration runner; initial empty migration or extensions-only migration committed.
- **Domain package:** `packages/domain/` with test runner configured and one passing smoke test establishing the convention for co-located `*.test.ts` files.

Monorepo tooling (pnpm workspaces or equivalent), Docker Compose for local Postgres, and README with run instructions.

## Acceptance criteria

- [ ] `pnpm install` (or equivalent) succeeds at repo root
- [ ] Local Postgres starts via Docker Compose; migrations run cleanly
- [ ] API responds 200 on `/v1/health`
- [ ] Expo app launches to a placeholder screen
- [ ] Next.js app serves a placeholder page
- [ ] Domain package has at least one passing unit test
- [ ] Shared API error response shape documented in README or ADR stub

## Blocked by

None — can start immediately
