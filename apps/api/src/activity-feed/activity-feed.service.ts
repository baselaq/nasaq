import { Inject, Injectable } from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { activityEventMatchesTeam } from "./activity-feed-summary.js";
import type { ActivityEventEntity } from "./entities/activity-event.entity.js";
import {
  ACTIVITY_FEED_REPOSITORY,
  type ActivityFeedRepository,
} from "./repositories/activity-feed.repository.interface.js";

@Injectable()
export class ActivityFeedService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(ACTIVITY_FEED_REPOSITORY)
    private readonly activityFeedRepository: ActivityFeedRepository,
  ) {}

  async record(
    clubId: string,
    type: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.activityFeedRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      type,
      payload,
    });
  }

  async list(
    clubId: string,
    limit = 20,
    teamId?: string,
  ): Promise<ActivityEventEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const take = Math.min(Math.max(limit, 1), 100);
    const scopedTeamId = teamId?.trim() || undefined;
    const fetchCount = scopedTeamId ? take * 4 : take;

    const events = await this.activityFeedRepository.listByClubId(
      scope.databaseName,
      scope.clubId,
      fetchCount,
    );

    if (!scopedTeamId) {
      return events.slice(0, take);
    }

    return events
      .filter((event) => activityEventMatchesTeam(event.payload, scopedTeamId))
      .slice(0, take);
  }
}
