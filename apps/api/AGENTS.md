# Nasaq API — agent conventions

## Module layout

```
feature/
  dto/
  entities/
  repositories/
    {feature}.repository.interface.ts   # Symbol token + interface
    typeorm-{feature}.repository.ts     # TenantConnectionService inside
  {feature}.controller.ts               # Response DTOs only — never *Entity
  {feature}.service.ts                  # Business logic
  {feature}.module.ts
```

Control-plane entities (users, clubs, OTP, push devices) use `@InjectRepository` on the shared database. Tenant-scoped data uses repository interfaces backed by `TenantConnectionService`.

## Response DTO rule

Controllers must not return `*Entity`. Map with `*ResponseDto.fromEntity()` (or equivalent) at the controller boundary. `ClassSerializerInterceptor` is registered once via `SharedModule` `APP_INTERCEPTOR`.

## Configuration

All runtime environment reads go through `@nestjs/config` factories under `src/config/` and `ConfigService` (`app.isProduction`, `app.isTest`, `app.corsOrigins`, `app.swaggerEnabled`, etc.). Do not read `process.env` outside config factories.

## Domain events

Side effects (activity feed writes, push notifications) use `@nestjs/event-emitter` typed events in `src/shared/events/`. Services emit; listeners in `activity-feed`, `push`, and feature modules handle persistence.

Event names use dot notation: `member.created`, `fee.invoice.paid`, `event.created`.

## Testing

- **Integration tests** (`test/*.test.ts`): Supertest + real DB — guards, tenancy, migrations.
- **Unit tests** (`test/*.service.test.ts`): `Test.createTestingModule` with mocked repository Symbol tokens — no database.

## Global modules

`ConfigModule`, `DatabaseModule`, `TenantModule`, and `SharedModule` stay `@Global()`. Import `UsersModule` and `ActivityFeedModule` explicitly where needed.

## API docs

Swagger is enabled when `SWAGGER_ENABLED=true` (see `/docs`). Use `@ApiTags`, `@ApiBearerAuth()` on protected controllers, and `@ApiProperty()` on DTOs.
