# Nasaq API — NestJS Platform Issues

Parent PRD: [`prd.md`](../../prd.md) · Best-practices reference: [`.agents/skills/nestjs-best-practices/SKILL.md`](../../.agents/skills/nestjs-best-practices/SKILL.md)

These issues establish the NestJS API platform **before** feature slices (#002+) ship domain endpoints. They replace the Fastify scaffold in `apps/api` with a production-grade NestJS foundation aligned to the Nasaq error contract and multi-tenant MVP requirements.

All issues labeled **`ready-for-agent`**. Publish to GitHub Issues when `gh` is available:

```bash
for f in issues/api/*.md; do
  [[ "$f" == *README* ]] && continue
  gh issue create --title "$(grep '^title:' "$f" | sed 's/title: //')" \
    --label "ready-for-agent,api-platform" \
    --body "$(sed '/^---$/,$d' "$f" | tail -n +2)"
done
```

## Dependency order

| # | Issue | Type | Blocked by | NestJS rules |
| :-: | :---- | :--- | :--------- | :----------- |
| api-001 | [NestJS bootstrap + validated config + graceful shutdown](./api-001-nestjs-bootstrap-config-shutdown.md) | AFK | — | `arch-feature-modules`, `devops-use-config-module`, `devops-graceful-shutdown` |
| api-002 | [Terminus health probes + structured logging](./api-002-terminus-health-logging.md) | AFK | api-001 | `micro-use-health-checks`, `devops-use-logging` |
| api-003 | [Global error filter + validation + response serialization](./api-003-error-validation-serialization.md) | AFK | api-001 | `error-use-exception-filters`, `security-validate-all-input`, `api-use-dto-serialization`, `api-use-pipes` |
| api-004 | [Postgres + migrations + repository pattern](./api-004-database-migrations-repository.md) | AFK | api-001 | `db-use-migrations`, `arch-use-repository-pattern`, `di-use-interfaces-tokens` |
| api-005 | [Auth guards + JWT tokens + rate limiting + club tenancy](./api-005-auth-guards-rate-limiting.md) | AFK | api-003, api-004 | `security-use-guards`, `security-auth-jwt`, `security-rate-limiting`, `di-prefer-constructor-injection` |

## Product issue impact

| Product issue | Requires API platform |
| :------------ | :-------------------- |
| #001 Monorepo scaffold | api-001 replaces Fastify API deliverable |
| #002 Admin OTP login | api-003, api-004, api-005 |
| #003–#023 Feature slices | api-005 (auth/tenancy baseline) |

**Suggested order:** Complete api-001 → api-002 + api-003 + api-004 (parallel) → api-005 → resume #002.
