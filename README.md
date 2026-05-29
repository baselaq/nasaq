# Nasaq

Arabic-first club management platform for Jordan. See `prd.md` and `issues/` for scope.

## Prerequisites

- Node.js 22+
- pnpm 10+
- Docker (optional, for Postgres)

## Setup

```bash
pnpm install
docker compose up -d   # optional local Postgres
```

## Test (TDD)

```bash
pnpm test       # domain package (@nasaq/domain)
pnpm test:api   # API integration tests (@nasaq/api)
```

## API

```bash
pnpm --filter @nasaq/api dev
curl http://localhost:3000/v1/health
# → { "status": "ok" }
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
  api/          Fastify REST API
packages/
  domain/       Pure domain logic + unit tests
issues/         Vertical slice issue breakdown
```

Expo mobile app and Next.js web app shells are tracked in issue #001 and not scaffolded yet.
