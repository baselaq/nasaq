# Nasaq

Arabic-first club management platform for Jordan. See `prd.md` and `issues/` for scope.

## Prerequisites

- Node.js 22+
- pnpm 10+
- Docker (optional, for Postgres)

## Setup

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
docker compose up -d
pnpm --filter @nasaq/api db:migrate
```

Postgres runs on **port 5433** (avoids conflict with a local Postgres on 5432).

## Test (TDD)

```bash
pnpm test       # domain package (@nasaq/domain)
pnpm test:api   # NestJS API integration tests (@nasaq/api)
```

## API

NestJS app with feature modules, validated config, Terminus health probes, global error filter, TypeORM + Postgres, JWT guards, and rate limiting.

```bash
pnpm --filter @nasaq/api dev
curl http://localhost:3000/v1/health        # → { "status": "ok" }
curl http://localhost:3000/v1/health/live     # liveness probe
curl http://localhost:3000/v1/health/ready  # readiness (requires Postgres)
```

Protected stub route (requires Bearer JWT):

```bash
curl http://localhost:3000/v1/me -H "Authorization: Bearer <token>"
```

## API error format

All API errors use:

```json
{
  "error": {
    "code": "tier_limit_reached",
    "message": "Human-readable message",
    "metadata": { "upgradeCta": true }
  }
}
```

## Domain modules

| Module | Path | Status |
| :----- | :--- | :----- |
| `subscription-gating` | `packages/domain/src/subscription-gating` | ✅ tested |
| `fee-billing` | — | planned (#012) |
| `rbac-service` | — | planned (#007) |

## Monorepo layout

```
apps/
  api/          NestJS REST API (see issues/api/ for platform slices)
packages/
  domain/       Pure domain logic + unit tests
issues/         Vertical slice issue breakdown
```

Expo mobile app and Next.js web app shells are tracked in issue #001 and not scaffolded yet.
