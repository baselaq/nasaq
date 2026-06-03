import {
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";
import type { EventType } from "../entities/event.entity.js";

export class UpdateEventDto {
  @IsOptional()
  @IsUUID("4")
  teamId?: string | null;

  @IsOptional()
  @IsIn(["training", "match", "club_event"])
  type?: EventType;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsDateString()
  startAt?: string;

  @IsOptional()
  @IsDateString()
  endAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  mapsUrl?: string | null;
}
