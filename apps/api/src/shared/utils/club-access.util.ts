import {
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import type { ClubStatus } from "../../clubs/types/club-status.js";
import { isClubLive } from "../../clubs/types/club-status.js";
import type { AuthUser } from "../types/auth-user.types.js";
import type { RequestWithClubContext } from "../types/club-context.types.js";

export function assertClubRouteAccess(input: {
  request: RequestWithClubContext;
  user?: AuthUser;
  allowOpsRead?: boolean;
}): void {
  const { request, user, allowOpsRead = false } = input;

  if (user?.role === "nasaq_admin" && allowOpsRead && request.isPlatformHost) {
    return;
  }

  const clubContext = request.clubContext;

  if (!clubContext) {
    if (request.isPlatformHost) {
      return;
    }

    throw new BadRequestException({
      code: "club_not_found",
      message: "Club host could not be resolved",
    });
  }

  if (user?.role === "nasaq_admin" && allowOpsRead) {
    return;
  }

  assertClubStatusAllowsAccess(clubContext.status);
}

export function assertClubStatusAllowsAccess(status: ClubStatus): void {
  if (isClubLive(status)) {
    return;
  }

  if (status === "suspended") {
    throw new ForbiddenException({
      code: "club_suspended",
      message: "Club is suspended",
    });
  }

  if (status === "archived") {
    throw new ForbiddenException({
      code: "club_archived",
      message: "Club is archived",
    });
  }

  throw new ForbiddenException({
    code: "club_not_live",
    message: "Club is not live yet",
  });
}
