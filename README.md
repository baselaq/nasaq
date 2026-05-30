# Nasaq

Arabic-first club management platform for Jordan. See `prd.md` and `issues/` for scope.

## Prerequisites

- Node.js 22+
- pnpm 10+
- Docker (optional, for Postgres)
- Expo Go or iOS Simulator / Android Emulator (for mobile)

## Setup

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/mobile/.env.example apps/mobile/.env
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
pnpm dev:api
curl http://localhost:3000/v1/health        # → { "status": "ok" }
curl http://localhost:3000/v1/health/live     # liveness probe
curl http://localhost:3000/v1/health/ready  # readiness (requires Postgres)
```

Admin OTP flow (mock SMS logs OTP to API console in development):

```bash
curl -X POST http://localhost:3000/v1/auth/otp/send \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+962791234567"}'

curl -X POST http://localhost:3000/v1/auth/otp/verify \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+962791234567","code":"123456"}'
```

Protected stub route (requires Bearer JWT):

```bash
curl http://localhost:3000/v1/me -H "Authorization: Bearer <token>"
```

## Mobile (Expo)

Arabic-first RTL admin app with phone OTP login and first-time club setup.

```bash
pnpm dev:mobile
```

Set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env`:

- iOS Simulator: `http://localhost:3000/v1`
- Android Emulator: `http://10.0.2.2:3000/v1`
- Physical device: `http://<your-lan-ip>:3000/v1`

Flow: **login → OTP → club creation (first login) → dashboard**.

## Web (Next.js)

Placeholder shell for magic-link pages and the internal ops panel.

```bash
pnpm dev:web
open http://localhost:3000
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
  mobile/       Expo admin/coach app (OTP auth, club bootstrap)
  web/          Next.js shell (magic links + ops panel later)
packages/
  domain/       Pure domain logic + unit tests
issues/         Vertical slice issue breakdown
```
