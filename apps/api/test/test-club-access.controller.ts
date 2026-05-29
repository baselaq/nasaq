import {
  Controller,
  ForbiddenException,
  Get,
  Param,
} from "@nestjs/common";
import { Roles } from "../src/shared/decorators/roles.decorator.js";

@Controller("clubs/:clubId")
export class TestClubAccessController {
  @Get()
  @Roles("admin")
  getClub(@Param("clubId") clubId: string): { clubId: string } {
    return { clubId };
  }

  @Get("coach-only")
  @Roles("coach")
  coachOnly(): { ok: true } {
    return { ok: true };
  }
}

@Controller("clubs/:clubId/forbidden")
export class TestClubForbiddenController {
  @Get()
  @Roles("admin")
  forbidden(): never {
    throw new ForbiddenException({
      code: "forbidden",
      message: "Should not reach here",
    });
  }
}
