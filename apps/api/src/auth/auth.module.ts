import { Module, forwardRef } from "@nestjs/common";
import { UsersModule } from "../users/users.module.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { OtpChallengeEntity } from "./entities/otp-challenge.entity.js";
import { OtpController } from "./otp.controller.js";
import { OtpService } from "./otp.service.js";
import { MockSmsProvider } from "./providers/mock-sms.provider.js";
import { SMS_PROVIDER } from "./providers/sms-provider.interface.js";
import { JwtStrategy } from "./strategies/jwt.strategy.js";
import { MagicLinkService } from "../shared/services/magic-link.service.js";

@Module({
  imports: [
    forwardRef(() => UsersModule),
    TypeOrmModule.forFeature([
      OtpChallengeEntity,
      UserEntity,
      ClubMembershipEntity,
    ]),
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>("auth.jwtSecret"),
        signOptions: {
          expiresIn: configService.get<string>("auth.jwtAccessTtl") ?? "7d",
        },
      }),
    }),
  ],
  controllers: [AuthController, OtpController],
  providers: [
    AuthService,
    JwtStrategy,
    OtpService,
    MagicLinkService,
    { provide: SMS_PROVIDER, useClass: MockSmsProvider },
  ],
  exports: [AuthService, JwtModule, OtpService, MagicLinkService, SMS_PROVIDER],
})
export class AuthModule {}
