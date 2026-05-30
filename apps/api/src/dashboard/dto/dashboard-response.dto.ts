import { Expose, Type } from "class-transformer";
import type { ChecklistItemState } from "../checklist.types.js";

@Expose()
export class DashboardStatsDto {
  @Expose({ name: "membersCount" })
  membersCount!: number;

  @Expose({ name: "upcomingEventsCount" })
  upcomingEventsCount!: number;

  @Expose({ name: "outstandingFeesCount" })
  outstandingFeesCount!: number;
}

@Expose()
export class ChecklistItemDto {
  @Expose()
  id!: string;

  @Expose()
  completed!: boolean;

  @Expose()
  dismissed!: boolean;
}

@Expose()
export class DashboardResponseDto {
  @Expose()
  @Type(() => DashboardStatsDto)
  stats!: DashboardStatsDto;

  @Expose()
  @Type(() => ChecklistItemDto)
  checklist!: ChecklistItemDto[];

  static build(input: {
    stats: DashboardStatsDto;
    checklist: ChecklistItemState[];
  }): DashboardResponseDto {
    const dto = new DashboardResponseDto();
    dto.stats = input.stats;
    dto.checklist = input.checklist.map((item) => {
      const row = new ChecklistItemDto();
      row.id = item.id;
      row.completed = item.completed;
      row.dismissed = item.dismissed;
      return row;
    });
    return dto;
  }
}
