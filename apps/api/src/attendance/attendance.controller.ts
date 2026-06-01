import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { AttendanceService } from "./attendance.service.js";
import { MarkAttendanceDto } from "./dto/mark-attendance.dto.js";

@Controller("events")
@Roles("admin", "coach")
export class AttendanceController {
  constructor(
    @Inject(AttendanceService) private readonly attendanceService: AttendanceService,
  ) {}

  @Get(":id/attendance-roster")
  getRoster(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.attendanceService.getAttendanceRoster(clubId, user, id);
  }

  @Patch(":id/attendance")
  markAttendance(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: MarkAttendanceDto,
  ) {
    return this.attendanceService.markAttendance(clubId, user, id, body);
  }
}
