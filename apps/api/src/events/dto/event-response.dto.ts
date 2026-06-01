import { Expose } from "class-transformer";
import type { EventEntity } from "../entities/event.entity.js";
import { formatJordanDateTime } from "../../shared/utils/jordan-timezone.util.js";

@Expose()
export class EventResponseDto {
  @Expose()
  id!: string;

  @Expose()
  clubId!: string;

  @Expose()
  teamId!: string | null;

  @Expose()
  seriesId!: string | null;

  @Expose()
  type!: string;

  @Expose()
  title!: string;

  @Expose()
  startAt!: string;

  @Expose()
  endAt!: string;

  @Expose({ name: "startAtJordan" })
  startAtJordan!: string;

  @Expose({ name: "endAtJordan" })
  endAtJordan!: string;

  @Expose()
  location!: string | null;

  @Expose()
  mapsUrl!: string | null;

  static fromEntity(entity: EventEntity): EventResponseDto {
    const dto = new EventResponseDto();
    dto.id = entity.id;
    dto.clubId = entity.clubId;
    dto.teamId = entity.teamId;
    dto.seriesId = entity.seriesId;
    dto.type = entity.type;
    dto.title = entity.title;
    dto.startAt = entity.startAt.toISOString();
    dto.endAt = entity.endAt.toISOString();
    dto.startAtJordan = formatJordanDateTime(entity.startAt);
    dto.endAtJordan = formatJordanDateTime(entity.endAt);
    dto.location = entity.location;
    dto.mapsUrl = entity.mapsUrl;
    return dto;
  }
}
