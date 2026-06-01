import { Transform } from "class-transformer";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { CLUB_STATUSES, type ClubStatus } from "../../clubs/types/club-status.js";

export class OpsListClubsQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    const raw = Array.isArray(value) ? value : String(value).split(",");
    const statuses = raw
      .flatMap((entry) => String(entry).split(","))
      .map((entry) => entry.trim())
      .filter(Boolean);

    return statuses.length > 0 ? statuses : undefined;
  })
  @IsEnum(CLUB_STATUSES, { each: true })
  status?: ClubStatus[];
}
