import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { AttendanceService } from "./attendance.service.js";
import { MarkAttendanceDto } from "./dto/mark-attendance.dto.js";
import { SyncOfflineBatchDto } from "../sync/dto/sync-offline-batch.dto.js";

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

@Controller("members")
@Roles("admin")
export class MemberAttendanceHistoryController {
  constructor(
    @Inject(AttendanceService) private readonly attendanceService: AttendanceService,
  ) {}

  @Get(":id/attendance-history")
  getHistory(
    @ActiveClubId() clubId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.attendanceService.getMemberAttendanceHistory(clubId, id);
  }
}

@Controller("sync")
@Roles("admin", "coach")
export class SyncOfflineController {
  constructor(
    @Inject(AttendanceService) private readonly attendanceService: AttendanceService,
  ) {}

  @Post("offline-batch")
  @HttpCode(HttpStatus.OK)
  syncOfflineBatch(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: SyncOfflineBatchDto,
  ) {
    return this.attendanceService.syncOfflineBatch(clubId, user, body.marks);
  }
}
