import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import type { DatabaseConfig } from "../config/database.config.js";
import { ClubEntity } from "../clubs/entities/club.entity.js";
import { OtpChallengeEntity } from "../auth/entities/otp-challenge.entity.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { MemberEntity } from "../members/entities/member.entity.js";
import { TeamEntity } from "../teams/entities/team.entity.js";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        if (process.env.NODE_ENV === "test") {
          const database = configService.get<DatabaseConfig>("database", {
            infer: true,
          });

          return {
            type: "postgres" as const,
            host: database?.host,
            port: database?.port,
            username: database?.username,
            password: database?.password,
            database: database?.database,
            entities: [
              UserEntity,
              ClubEntity,
              ClubMembershipEntity,
              OtpChallengeEntity,
              TeamEntity,
              MemberEntity,
            ],
            synchronize: true,
            dropSchema: true,
            retryAttempts: 0,
          };
        }

        const database = configService.get<DatabaseConfig>("database", {
          infer: true,
        });

        return {
          type: "postgres" as const,
          host: database?.host,
          port: database?.port,
          username: database?.username,
          password: database?.password,
          database: database?.database,
          entities: [
            UserEntity,
            ClubEntity,
            ClubMembershipEntity,
              OtpChallengeEntity,
              TeamEntity,
              MemberEntity,
            ],
            synchronize: false,
          autoLoadEntities: true,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
