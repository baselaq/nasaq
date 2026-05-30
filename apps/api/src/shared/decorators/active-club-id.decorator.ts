import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import type { AuthUser } from "../types/auth-user.types.js";

export function resolveActiveClubId(
  user: AuthUser,
  headers: Record<string, string | string[] | undefined>,
): string {
  if (user.role === "nasaq_admin") {
    const rawClubId = headers["x-club-id"];
    const clubId = Array.isArray(rawClubId) ? rawClubId[0] : rawClubId;

    if (!clubId) {
      throw new BadRequestException({
        code: "club_context_required",
        message: "X-Club-Id header is required for owner operations",
      });
    }

    return clubId;
  }

  if (!user.club_id) {
    throw new ForbiddenException({
      code: "forbidden",
      message: "Club access denied",
    });
  }

  return user.club_id;
}

export const ActiveClubId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<{
      user?: AuthUser;
      headers: Record<string, string | string[] | undefined>;
    }>();

    if (!request.user) {
      throw new ForbiddenException({
        code: "forbidden",
        message: "Club access denied",
      });
    }

    return resolveActiveClubId(request.user, request.headers);
  },
);
