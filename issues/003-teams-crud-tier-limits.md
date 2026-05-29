---
title: Teams CRUD + free-tier team limit
labels: ready-for-agent
type: AFK
issue: 003
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Admins can create and manage a flat list of teams within their club. The `subscription-gating` module enforces the Free tier limit of **1 team** — attempting to create a second team returns a structured error with upgrade CTA metadata.

Schema: `teams` (club_id, name).

API: list/create/update/delete teams scoped by club_id from session. RBAC: admin only.

Mobile: teams management screen accessible from settings or onboarding; clear error UI when tier limit reached.

Unit tests for `subscription-gating.can-add-team()` covering free (blocked at 2) and standard (allowed up to 5).

## Acceptance criteria

- [ ] Admin can create, list, rename, and delete teams
- [ ] Free-tier club blocked from creating a 2nd team with error code `tier_limit_reached`
- [ ] Error response includes metadata for upgrade CTA in mobile UI
- [ ] Coach cannot access team management endpoints (403)
- [ ] `subscription-gating` unit tests pass for free and standard tiers

## Blocked by

- #002 Admin phone OTP login + club creation
