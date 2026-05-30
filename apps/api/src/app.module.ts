import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { AuthModule } from "./auth/auth.module.js";
import { appConfig } from "./config/app.config.js";
import { authConfig } from "./config/auth.config.js";
import { databaseConfig } from "./config/database.config.js";
import { validationSchema } from "./config/validation.schema.js";
import { ClubsModule } from "./clubs/clubs.module.js";
import { DashboardModule } from "./dashboard/dashboard.module.js";
import { DatabaseModule } from "./database/database.module.js";
import { HealthModule } from "./health/health.module.js";
import { MembersModule } from "./members/members.module.js";
import { OpsModule } from "./ops/ops.module.js";
import { OwnerModule } from "./owner/owner.module.js";
import { SharedModule } from "./shared/shared.module.js";
import { TeamsModule } from "./teams/teams.module.js";
import { UsersModule } from "./users/users.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, authConfig],
      validationSchema,
      validationOptions: {
        abortEarly: true,
        allowUnknown: true,
      },
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== "production"
            ? { target: "pino-pretty", options: { singleLine: true } }
            : undefined,
        autoLogging: true,
        genReqId: (req) =>
          (req.headers["x-request-id"] as string | undefined) ??
          crypto.randomUUID(),
      },
    }),
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60_000,
        limit: 100,
      },
      {
        name: "auth",
        ttl: 900_000,
        limit: 5,
      },
    ]),
    DatabaseModule,
    SharedModule,
    UsersModule,
    HealthModule,
    AuthModule,
    ClubsModule,
    TeamsModule,
    MembersModule,
    DashboardModule,
    OwnerModule,
    OpsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
