import { IsDateString, IsIn, IsUUID } from "class-validator";
import type { AttendanceStatus } from "../entities/attendance-record.entity.js";

export class MarkAttendanceDto {
  @IsUUID()
  memberId!: string;

  @IsIn(["present", "absent", "excused"])
  status!: AttendanceStatus;

  @IsDateString()
  clientTimestamp!: string;
}
