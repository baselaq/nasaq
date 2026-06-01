import { IsIn, IsOptional, IsString, IsUUID, MaxLength, MinLength } from "class-validator";
import type { AnnouncementAudienceType } from "../entities/announcement.entity.js";

export class CreateAnnouncementDto {
  @IsIn(["club", "team", "members"])
  audienceType!: AnnouncementAudienceType;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  audienceRef?: string;

  @IsOptional()
  @IsUUID()
  teamId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  body!: string;
}
