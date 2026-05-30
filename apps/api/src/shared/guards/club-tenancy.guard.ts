import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import type { AuthUser } from "../types/auth-user.types.js";

@Injectable()
export class ClubTenancyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      user?: AuthUser;
      params?: Record<string, string>;
    }>();

    const user = request.user;
    if (!user) {
      return true;
    }

    if (user.role === "nasaq_admin") {
      return true;
    }

    const clubId = request.params?.clubId ?? request.params?.club_id;
    if (!clubId) {
      return true;
    }

    if (clubId !== user.club_id) {
      throw new ForbiddenException({
        code: "forbidden",
        message: "Club access denied",
      });
    }

    return true;
  }
}
