import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserEntity } from "../../users/entities/user.entity.js";
import { opsRoleIncludes, type OpsRole } from "../../users/types/ops-role.js";
import type { AuthUser } from "../types/auth-user.types.js";
import { OPS_ROLE_KEY } from "../decorators/ops-role.decorator.js";

@Injectable()
export class OpsRoleGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRole = this.reflector.getAllAndOverride<OpsRole | undefined>(
      OPS_ROLE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRole) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = request.user;

    if (!user) {
      return true;
    }

    if (user.role !== "nasaq_admin") {
      throw new ForbiddenException({
        code: "forbidden",
        message: "Nasaq admin access required",
      });
    }

    const record = await this.usersRepository.findOne({
      where: { id: user.sub },
    });

    if (!record) {
      throw new UnauthorizedException({
        code: "session_stale",
        message: "Session is no longer valid. Sign in again.",
      });
    }

    const effectiveRole =
      record.opsRole ?? (record.isNasaqAdmin ? "ops_break_glass" : undefined);

    if (!effectiveRole) {
      throw new ForbiddenException({
        code: "insufficient_ops_role",
        message: "Insufficient ops permissions",
      });
    }

    if (!opsRoleIncludes(effectiveRole, requiredRole)) {
      throw new ForbiddenException({
        code: "insufficient_ops_role",
        message: "Insufficient ops permissions",
      });
    }

    return true;
  }
}
