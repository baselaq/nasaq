import { timingSafeEqual } from "node:crypto";
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuthService } from "../auth/auth.service.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { UserEntity } from "../users/entities/user.entity.js";
import type { JwtPayload } from "../shared/types/auth-user.types.js";

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
    @Inject(ConfigService) private readonly configService: ConfigService,
    @Inject(AuthService) private readonly authService: AuthService,
  ) {}

  async validateJwtPayload(payload: JwtPayload): Promise<JwtPayload> {
    const user = await this.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException({
        code: "user_not_found",
        message: "User no longer exists",
      });
    }

    if (payload.role === "nasaq_admin") {
      if (!user.isNasaqAdmin) {
        throw new UnauthorizedException({
          code: "admin_access_revoked",
          message: "Admin access has been revoked",
        });
      }
      return payload;
    }

    if (payload.club_id) {
      const membership = await this.membershipRepository.findOne({
        where: { userId: user.id, clubId: payload.club_id },
      });

      if (!membership || membership.status !== "active") {
        throw new UnauthorizedException({
          code: "membership_inactive",
          message: "Membership is inactive for this club",
        });
      }

      if (payload.iat) {
        const tokenIssuedAt = new Date(payload.iat * 1000);
        if (tokenIssuedAt < membership.updatedAt) {
          throw new UnauthorizedException({
            code: "token_stale",
            message: "Token was issued before membership changed",
          });
        }
      }
    }

    return payload;
  }

  async onModuleInit(): Promise<void> {
    await this.ensureOwnerUser();
  }

  findById(id: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  findByPhone(phone: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { phone } });
  }

  async findOrCreateByPhone(phone: string): Promise<UserEntity> {
    const existing = await this.findByPhone(phone);
    if (existing) {
      return existing;
    }

    return this.userRepository.save({
      phone,
      isNasaqAdmin: false,
      isSystem: false,
    });
  }

  async ensureOwnerUser(): Promise<UserEntity> {
    const ownerPhone = this.configService.get<string>("auth.ownerPhone")!;
    let owner = await this.findByPhone(ownerPhone);

    if (!owner) {
      owner = await this.userRepository.save({
        phone: ownerPhone,
        isNasaqAdmin: true,
        isSystem: true,
        opsRole: "ops_break_glass",
      });
      return owner;
    }

    if (!owner.isNasaqAdmin || !owner.isSystem) {
      owner.isNasaqAdmin = true;
      owner.isSystem = true;
      owner.opsRole = owner.opsRole ?? "ops_break_glass";
      return this.userRepository.save(owner);
    }

    if (!owner.opsRole) {
      owner.opsRole = "ops_break_glass";
      return this.userRepository.save(owner);
    }

    return owner;
  }

  async loginOwner(password: string): Promise<{ accessToken: string }> {
    const configuredPassword =
      this.configService.get<string>("auth.ownerPassword") ?? "";

    if (
      configuredPassword.length === 0 ||
      password.length !== configuredPassword.length ||
      !timingSafeEqual(Buffer.from(password), Buffer.from(configuredPassword))
    ) {
      throw new UnauthorizedException({
        code: "invalid_owner_credentials",
        message: "Invalid owner credentials",
      });
    }

    const owner = await this.ensureOwnerUser();

    return {
      accessToken: this.authService.signAccessToken({
        sub: owner.id,
        role: "nasaq_admin",
      }),
    };
  }

  async assertCanDeleteUser(userId: string): Promise<void> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException({
        code: "user_not_found",
        message: "User not found",
      });
    }

    if (user.isSystem) {
      throw new ForbiddenException({
        code: "system_user_protected",
        message: "System users cannot be deleted",
      });
    }
  }
}
