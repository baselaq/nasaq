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

export class CreateEventDto {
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
  startAt!: string;

  @IsDateString()
  endAt!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  mapsUrl?: string | null;
}
