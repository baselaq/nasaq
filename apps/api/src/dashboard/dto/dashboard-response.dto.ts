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
export class ActivityFeedItemDto {
  @Expose()
  id!: string;

  @Expose()
  type!: string;

  @Expose()
  summary!: string;

  @Expose()
  payload!: Record<string, unknown>;

  @Expose({ name: "createdAt" })
  createdAt!: string;
}

@Expose()
export class QuickActionDto {
  @Expose()
  id!: string;

  @Expose()
  label!: string;

  @Expose()
  route!: string;
}

@Expose()
export class DashboardResponseDto {
  @Expose()
  @Type(() => DashboardStatsDto)
  stats!: DashboardStatsDto;

  @Expose()
  @Type(() => ChecklistItemDto)
  checklist!: ChecklistItemDto[];

  @Expose({ name: "activityFeed" })
  @Type(() => ActivityFeedItemDto)
  activityFeed!: ActivityFeedItemDto[];

  @Expose({ name: "quickActions" })
  @Type(() => QuickActionDto)
  quickActions!: QuickActionDto[];

  static build(input: {
    stats: DashboardStatsDto;
    checklist: ChecklistItemState[];
    activityFeed: ActivityFeedItemDto[];
    quickActions: QuickActionDto[];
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
    dto.activityFeed = input.activityFeed;
    dto.quickActions = input.quickActions;
    return dto;
  }
}
