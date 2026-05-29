---
title: Postgres + migrations + repository pattern
labels: ready-for-agent, api-platform
type: AFK
issue: api-004
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Wire PostgreSQL into the NestJS app with migrations and a repository pattern that feature modules (#002+) will follow.

Deliver:

- **Database module:** TypeORM (or agreed ORM) connected via `ConfigService` — no hardcoded credentials. `autoLoadEntities: true`, `synchronize: false` in all environments.
- **Migration runner:** CLI script (`pnpm --filter @nasaq/api db:migrate`) and an initial migration (extensions-only or empty schema). Migrations are the only approved schema-change path — no `synchronize: true`.
- **Repository pattern:** Demonstrate with a `clubs` entity stub (id, name, plan, created_at) and a `ClubsRepository` class encapsulating queries. Services depend on the repository, not `@InjectRepository` directly.
- **Injection tokens:** Export repository interfaces via symbols/tokens so tests can swap in-memory fakes without touching services (`di-use-interfaces-tokens`).
- **Multi-tenant convention:** Document (ADR stub or README) that all tenant-scoped tables include `club_id` and repositories accept `clubId` on query methods.
- **Docker Compose:** Local Postgres service documented in root README; connection env vars validated by ConfigModule (api-001).

Transactions for multi-step writes are deferred to feature issues but the repository layer must not prevent wrapping calls in a transaction.

## Acceptance criteria

- [ ] `docker compose up -d` + `pnpm --filter @nasaq/api db:migrate` succeeds against local Postgres
- [ ] App starts and TypeORM connects using validated config
- [ ] Initial migration committed and rerunnable on clean database
- [ ] `ClubsRepository` exists with at least `findById` and `save`; `ClubsService` uses it (no raw repository in service)
- [ ] Unit test mocks repository via injection token — no database required
- [ ] Readiness probe (api-002) includes Postgres ping once this lands
- [ ] `synchronize` is false in all environments

## Blocked by

- api-001 NestJS bootstrap + validated config + graceful shutdown
