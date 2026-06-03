import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { AuthModule } from "./auth/auth.module.js";
import { appConfig } from "./config/app.config.js";
import { authConfig } from "./config/auth.config.js";
import { databaseConfig } from "./config/database.config.js";
import { provisioningConfig } from "./config/provisioning.config.js";
import { validationSchema } from "./config/validation.schema.js";
import { ClubsModule } from "./clubs/clubs.module.js";
import { ClubEntity } from "./clubs/entities/club.entity.js";
import { DashboardModule } from "./dashboard/dashboard.module.js";
import { DatabaseModule } from "./database/database.module.js";
import { TenantModule } from "./database/tenant.module.js";
import { HealthModule } from "./health/health.module.js";
import { CoachesModule } from "./coaches/coaches.module.js";
import { EventsModule } from "./events/events.module.js";
import { MembersModule } from "./members/members.module.js";
import { RbacModule } from "./rbac/rbac.module.js";
import { OpsModule } from "./ops/ops.module.js";
import { OwnerModule } from "./owner/owner.module.js";
import { ProvisioningModule } from "./provisioning/provisioning.module.js";
import { ClubHostMiddleware } from "./shared/middleware/club-host.middleware.js";
import { ProductionThrottlerGuard } from "./shared/guards/production-throttler.guard.js";
import { SharedModule } from "./shared/shared.module.js";
import { TeamsModule } from "./teams/teams.module.js";
import { UpgradeRequestsModule } from "./upgrade-requests/upgrade-requests.module.js";
import { UsersModule } from "./users/users.module.js";
import { ActivityFeedModule } from "./activity-feed/activity-feed.module.js";
import { FeeBillingModule } from "./fee-billing/fee-billing.module.js";
import { AttendanceModule } from "./attendance/attendance.module.js";
import { AnnouncementsModule } from "./announcements/announcements.module.js";
import { PushModule } from "./push/push.module.js";
import { SyncModule } from "./sync/sync.module.js";
import { UserEntity } from "./users/entities/user.entity.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, authConfig, provisioningConfig],
      validationSchema,
      validationOptions: {
        abortEarly: true,
        allowUnknown: true,
      },
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          transport: configService.get<boolean>("app.isProduction")
            ? undefined
            : { target: "pino-pretty", options: { singleLine: true } },
          autoLogging: true,
          genReqId: (req) =>
            (req.headers["x-request-id"] as string | undefined) ??
            crypto.randomUUID(),
        },
      }),
    }),
    EventEmitterModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60_000,
        limit: 100,
      },
    ]),
    DatabaseModule,
    TenantModule,
    ProvisioningModule,
    SharedModule,
    UsersModule,
    HealthModule,
    AuthModule,
    ClubsModule,
    TeamsModule,
    MembersModule,
    CoachesModule,
    EventsModule,
    RbacModule,
    DashboardModule,
    OwnerModule,
    OpsModule,
    UpgradeRequestsModule,
    ActivityFeedModule,
    FeeBillingModule,
    AttendanceModule,
    AnnouncementsModule,
    PushModule,
    SyncModule,
    TypeOrmModule.forFeature([ClubEntity, UserEntity]),
  ],
  providers: [
    { provide: APP_GUARD, useClass: ProductionThrottlerGuard },
    ClubHostMiddleware,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(ClubHostMiddleware)
      .forRoutes({ path: "*path", method: RequestMethod.ALL });
  }
}
