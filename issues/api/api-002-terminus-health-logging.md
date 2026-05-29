---
title: Terminus health probes + structured logging
labels: ready-for-agent, api-platform
type: AFK
issue: api-002
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Upgrade the health module from a static stub to production-ready observability using `@nestjs/terminus` and structured logging.

Deliver:

- **Liveness probe:** `GET /v1/health/live` — confirms the process is alive (heap/memory check only; must not block on slow dependencies).
- **Readiness probe:** `GET /v1/health/ready` — confirms the service can accept traffic. Includes Postgres ping once api-004 wires the database; until then, readiness may check config loaded successfully.
- **Legacy alias:** `GET /v1/health` continues returning `{ "status": "ok" }` for backward compatibility.
- **Structured logging:** `nestjs-pino` (or equivalent) with JSON logs in production, pretty logs in development. Each request log includes method, path, status, duration, and a correlation/request ID.
- **Shutdown-aware readiness:** During graceful shutdown (api-001), readiness returns 503 so orchestrators stop routing new traffic.

Health checks must complete within 3 seconds. Readiness must not sequentially await unrelated external services.

## Acceptance criteria

- [ ] `GET /v1/health/live` returns 200 when the process is healthy
- [ ] `GET /v1/health/ready` returns 200 when Postgres is reachable (after api-004) or config is valid (before api-004)
- [ ] `GET /v1/health/ready` returns 503 during graceful shutdown
- [ ] HTTP request logs are structured JSON with request ID in production mode
- [ ] Health endpoints have Supertest/Vitest coverage for live and ready paths
- [ ] `GET /v1/health` still returns `{ "status": "ok" }`

## Blocked by

- api-001 NestJS bootstrap + validated config + graceful shutdown
