import { Controller, Get, Inject, Query } from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { ActivityFeedService } from "./activity-feed.service.js";

@Controller("activity-feed")
@Roles("admin", "coach")
export class ActivityFeedController {
  constructor(
    @Inject(ActivityFeedService)
    private readonly activityFeedService: ActivityFeedService,
  ) {}

  @Get()
  async list(
    @ActiveClubId() clubId: string,
    @Query("limit") limit?: string,
  ) {
    const parsed = limit ? parseInt(limit, 10) : 20;
    const events = await this.activityFeedService.list(
      clubId,
      Number.isNaN(parsed) ? 20 : parsed,
    );

    return events.map((event) => ({
      id: event.id,
      type: event.type,
      payload: event.payload,
      createdAt: event.createdAt.toISOString(),
    }));
  }
}
