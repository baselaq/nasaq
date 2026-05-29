import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import type { AuthUser, JwtPayload } from "../shared/types/auth-user.types.js";

@Injectable()
export class AuthService {
  constructor(
    @Inject(JwtService) private readonly jwtService: JwtService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  signAccessToken(user: AuthUser): string {
    return this.jwtService.sign(user, {
      secret: this.configService.get<string>("auth.jwtSecret"),
      expiresIn: this.configService.get<string>("auth.jwtAccessTtl") ?? "7d",
    });
  }

  verifyAccessToken(token: string): JwtPayload {
    return this.jwtService.verify<JwtPayload>(token, {
      secret: this.configService.get<string>("auth.jwtSecret"),
    });
  }
}
