---
title: Global error filter + validation + response serialization
labels: ready-for-agent, api-platform
type: AFK
issue: api-003
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Establish the API contract layer every feature module will inherit — centralized errors, input validation, and response shaping.

Deliver in `src/shared/`:

- **Global exception filter** mapping all thrown exceptions to the Nasaq error shape:

```json
{
  "error": {
    "code": "tier_limit_reached",
    "message": "Human-readable message",
    "metadata": { "upgradeCta": true }
  }
}
```

Map NestJS `HttpException`, validation failures, and unknown errors to stable `code` strings. Never hand-format error JSON in controllers.

- **Global `ValidationPipe`:** `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`. Validation errors return 400 with `error.code = "validation_failed"` and field-level metadata.
- **Response serialization:** `@Exclude()` / `@Expose()` on response DTOs via `ClassSerializerInterceptor` globally. Prevent accidental leakage of internal entity fields.
- **Domain exception base class:** Feature modules throw typed domain exceptions (e.g. `TierLimitReachedException`) that the filter translates — services throw domain errors, not raw HTTP responses.
- **E2E proof:** Supertest tests demonstrating 404, 400 validation, and 500 unknown-error shapes all match the contract documented in README.

Controllers must not use `@Res()` for manual JSON responses except file downloads.

## Acceptance criteria

- [ ] All API errors conform to `{ error: { code, message, metadata? } }`
- [ ] Invalid request bodies return 400 with `validation_failed` code and field details in metadata
- [ ] `NotFoundException` and custom domain exceptions map to stable error codes
- [ ] Unhandled exceptions return 500 without leaking stack traces in production
- [ ] Response DTOs strip excluded fields (verified by test)
- [ ] Supertest e2e suite covers at least three error scenarios
- [ ] README error format section remains accurate

## Blocked by

- api-001 NestJS bootstrap + validated config + graceful shutdown
