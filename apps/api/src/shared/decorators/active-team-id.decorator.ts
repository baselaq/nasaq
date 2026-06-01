import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import type { AuthUser } from "../types/auth-user.types.js";

export const ActiveTeamId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string | undefined => {
    const request = context.switchToHttp().getRequest<{
      user?: AuthUser;
      headers: Record<string, string | string[] | undefined>;
    }>();

    const raw = request.headers["x-active-team-id"];
    const teamId = Array.isArray(raw) ? raw[0] : raw;

    if (!teamId) {
      return undefined;
    }

    if (!request.user) {
      throw new ForbiddenException({
        code: "forbidden",
        message: "Authentication required",
      });
    }

    if (request.user.role === "coach" && request.user.active_team_id) {
      if (teamId !== request.user.active_team_id) {
        throw new ForbiddenException({
          code: "active_team_mismatch",
          message: "X-Active-Team-Id does not match session",
        });
      }
    }

    return teamId;
  },
);

export function requireActiveTeamId(teamId: string | undefined): string {
  if (!teamId) {
    throw new BadRequestException({
      code: "active_team_required",
      message: "X-Active-Team-Id header is required",
    });
  }

  return teamId;
}
