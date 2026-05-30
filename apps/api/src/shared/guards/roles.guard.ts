import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "../decorators/roles.decorator.js";
import type { AuthUser, UserRole } from "../types/auth-user.types.js";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException({
        code: "forbidden",
        message: "Insufficient permissions",
      });
    }

    if (user.role === "nasaq_admin") {
      return (
        requiredRoles.includes("nasaq_admin") || requiredRoles.includes("admin")
      );
    }

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException({
        code: "forbidden",
        message: "Insufficient permissions",
      });
    }

    return true;
  }
}
