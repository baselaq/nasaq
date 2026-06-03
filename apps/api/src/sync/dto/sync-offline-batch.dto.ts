import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsUUID,
  ValidateNested,
} from "class-validator";

export class OfflineAttendanceMarkDto {
  @IsUUID("4")
  eventId!: string;

  @IsUUID("4")
  memberId!: string;

  @IsIn(["present", "absent", "excused"])
  status!: "present" | "absent" | "excused";

  @IsDateString()
  clientTimestamp!: string;
}

export class SyncOfflineBatchDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OfflineAttendanceMarkDto)
  marks!: OfflineAttendanceMarkDto[];
}
