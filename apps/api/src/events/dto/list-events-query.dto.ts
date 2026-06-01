import { IsDateString, IsIn, IsOptional, IsUUID } from "class-validator";
import type { EventType } from "../entities/event.entity.js";

export class ListEventsQueryDto {
  @IsOptional()
  @IsUUID("4")
  teamId?: string;

  @IsOptional()
  @IsIn(["training", "match", "club_event"])
  type?: EventType;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
