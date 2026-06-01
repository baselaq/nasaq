import { Global, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import type { DatabaseConfig } from "../config/database.config.js";
import { ClubEntity } from "../clubs/entities/club.entity.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { OtpChallengeEntity } from "../auth/entities/otp-challenge.entity.js";
import { ProvisioningJobEntity } from "../provisioning/entities/provisioning-job.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";

const CONTROL_PLANE_ENTITIES = [
  UserEntity,
  ClubEntity,
  ClubMembershipEntity,
  OtpChallengeEntity,
  ProvisioningJobEntity,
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

        if (process.env.NODE_ENV === "test") {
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
