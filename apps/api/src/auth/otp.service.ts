import { createHash, randomInt } from "node:crypto";
import {
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, MoreThan, Repository } from "typeorm";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";
import { AuthService } from "./auth.service.js";
import { OtpChallengeEntity } from "./entities/otp-challenge.entity.js";
import type { MockSmsProvider } from "./providers/mock-sms.provider.js";
import {
  SMS_PROVIDER,
  type SmsProvider,
} from "./providers/sms-provider.interface.js";

const OTP_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(OtpChallengeEntity)
    private readonly otpRepository: Repository<OtpChallengeEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
    @Inject(SMS_PROVIDER) private readonly smsProvider: SmsProvider,
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  async sendOtp(phone: string): Promise<void> {
    const code = randomInt(100_000, 1_000_000).toString();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.otpRepository.save({
      phone,
      codeHash: this.hashCode(code),
      expiresAt,
      consumedAt: undefined,
    });

    await this.smsProvider.sendOtp(phone, code);
  }

  async verifyOtp(
    phone: string,
    code: string,
  ): Promise<{ accessToken: string; requiresClubSetup: boolean }> {
    const challenge = await this.otpRepository.findOne({
      where: {
        phone,
        consumedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: "DESC" },
    });

    if (!challenge || challenge.codeHash !== this.hashCode(code)) {
      throw new UnauthorizedException({
        code: "invalid_otp",
        message: "Invalid or expired OTP code",
      });
    }

    challenge.consumedAt = new Date();
    await this.otpRepository.save(challenge);

    let user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      user = await this.userRepository.save({ phone, isNasaqAdmin: false });
    }

    if (user.isNasaqAdmin) {
      return {
        accessToken: this.authService.signAccessToken({
          sub: user.id,
          role: "nasaq_admin",
        }),
        requiresClubSetup: false,
      };
    }

    const membership = await this.membershipRepository.findOne({
      where: { userId: user.id },
    });

    if (membership) {
      return {
        accessToken: this.authService.signAccessToken({
          sub: user.id,
          club_id: membership.clubId,
          role: membership.role,
        }),
        requiresClubSetup: false,
      };
    }

    return {
      accessToken: this.authService.signAccessToken({
        sub: user.id,
        role: "admin",
      }),
      requiresClubSetup: true,
    };
  }

  private hashCode(code: string): string {
    const secret = this.configService.get<string>("auth.jwtSecret") ?? "";
    return createHash("sha256").update(`${code}:${secret}`).digest("hex");
  }
}

export type { MockSmsProvider };
