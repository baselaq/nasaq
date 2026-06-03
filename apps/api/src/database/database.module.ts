import { Global, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import type { AppConfig } from "../config/app.config.js";
import type { DatabaseConfig } from "../config/database.config.js";
import { ClubEntity } from "../clubs/entities/club.entity.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { OtpChallengeEntity } from "../auth/entities/otp-challenge.entity.js";
import { CoachTeamAssignmentEntity } from "../coaches/entities/coach-team-assignment.entity.js";
import { ProvisioningJobEntity } from "../provisioning/entities/provisioning-job.entity.js";
import { UpgradeRequestEntity } from "../upgrade-requests/entities/upgrade-request.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { WaitlistEntryEntity } from "../waitlist/entities/waitlist-entry.entity.js";
import { SmsLogEntity } from "../sms/entities/sms-log.entity.js";
import { PushDeviceEntity } from "../push/entities/push-device.entity.js";

const CONTROL_PLANE_ENTITIES = [
  UserEntity,
  ClubEntity,
  ClubMembershipEntity,
  OtpChallengeEntity,
  ProvisioningJobEntity,
  CoachTeamAssignmentEntity,
  WaitlistEntryEntity,
  UpgradeRequestEntity,
  SmsLogEntity,
  PushDeviceEntity,
];

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const database = configService.get<DatabaseConfig>("database", {
          infer: true,
        });
        const app = configService.get<AppConfig>("app", { infer: true });

        if (app?.isTest) {
          return {
            type: "postgres" as const,
            host: database?.host,
            port: database?.port,
            username: database?.username,
            password: database?.password,
            database: database?.database,
            entities: CONTROL_PLANE_ENTITIES,
            synchronize: true,
            dropSchema: true,
            retryAttempts: 0,
          };
        }

        return {
          type: "postgres" as const,
          host: database?.host,
          port: database?.port,
          username: database?.username,
          password: database?.password,
          database: database?.database,
          entities: CONTROL_PLANE_ENTITIES,
          synchronize: false,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
