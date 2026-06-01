import { Type } from "class-transformer";
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import type { EventType } from "../entities/event.entity.js";

export class CreateEventSeriesDto {
  @IsOptional()
  @IsUUID("4")
  teamId?: string | null;

  @IsIn(["training", "match", "club_event"])
  type!: EventType;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title!: string;

  @IsDateString()
  seriesStart!: string;

  @IsDateString()
  seriesEnd!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  mapsUrl?: string | null;

  @IsOptional()
  @IsString()
  rrule?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(52)
  weekCount?: number;
}
