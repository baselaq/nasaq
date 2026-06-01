import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";

export type MagicLinkPurpose = "rsvp" | "registration" | "payment";

export type MagicLinkPayload = {
  purpose: MagicLinkPurpose;
  clubId: string;
  eventId?: string;
  memberId?: string;
  invoiceId?: string;
  tokenId?: string;
};

@Injectable()
export class MagicLinkService {
  constructor(
    @Inject(JwtService) private readonly jwtService: JwtService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  sign(payload: MagicLinkPayload, ttlSeconds = 7 * 24 * 60 * 60): string {
    return this.jwtService.sign(payload, {
      secret: this.magicLinkSecret(),
      expiresIn: ttlSeconds,
    });
  }

  verify(token: string): MagicLinkPayload {
    try {
      return this.jwtService.verify<MagicLinkPayload>(token, {
        secret: this.magicLinkSecret(),
      });
    } catch {
      throw new UnauthorizedException({
        code: "invalid_magic_link",
        message: "Magic link is invalid or expired",
      });
    }
  }

  generateOpaqueToken(): string {
    return randomBytes(32).toString("base64url");
  }

  hashOpaqueToken(token: string): string {
    const secret = this.configService.get<string>("auth.jwtSecret") ?? "";
    return createHmac("sha256", secret).update(token).digest("hex");
  }

  verifyOpaqueToken(token: string, hash: string): boolean {
    const computed = this.hashOpaqueToken(token);
    const left = Buffer.from(computed);
    const right = Buffer.from(hash);
    if (left.length !== right.length) {
      return false;
    }
    return timingSafeEqual(left, right);
  }

  private magicLinkSecret(): string {
    return (
      this.configService.get<string>("auth.magicLinkSecret") ??
      this.configService.get<string>("auth.jwtSecret") ??
      ""
    );
  }
}
