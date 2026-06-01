import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import { ActivityFeedService } from "../activity-feed/activity-feed.service.js";
import { FeatureGatingService } from "../shared/services/feature-gating.service.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { RbacService } from "../rbac/rbac.service.js";
import type { CreateAnnouncementDto } from "./dto/create-announcement.dto.js";
import { AnnouncementEntity } from "./entities/announcement.entity.js";

@Injectable()
export class AnnouncementsService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
    @Inject(FeatureGatingService)
    private readonly featureGating: FeatureGatingService,
    @Inject(RbacService) private readonly rbacService: RbacService,
    @Inject(ActivityFeedService)
    private readonly activityFeed: ActivityFeedService,
  ) {}

  async create(
    clubId: string,
    user: AuthUser,
    body: CreateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
    await this.featureGating.assertFeatureEnabled(clubId, "announcements");
    const scope = await this.tenantScopeService.resolve(clubId);

    let audienceType = body.audienceType;
    let audienceRef = body.audienceRef?.trim() ?? "";

    if (user.role === "coach") {
      if (audienceType !== "team") {
        throw new ForbiddenException({
          code: "coach_audience_forbidden",
          message: "Coaches can only publish team announcements",
        });
      }

      const teamId = body.teamId ?? audienceRef;
      if (!teamId) {
        throw new ForbiddenException({
          code: "coach_team_required",
          message: "Team is required for coach announcements",
        });
      }

      await this.rbacService.assertCoachCanAccessTeam(user, clubId, teamId);
      audienceType = "team";
      audienceRef = teamId;
    } else if (audienceType === "team") {
      audienceRef = body.teamId ?? audienceRef;
      if (!audienceRef) {
        throw new ForbiddenException({
          code: "team_required",
          message: "Team id is required for team audience",
        });
      }
    }

    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      AnnouncementEntity,
    );
    const saved = await repo.save({
      clubId: scope.clubId,
      authorUserId: user.sub,
      audienceType,
      audienceRef,
      body: body.body.trim(),
    });

    await this.activityFeed.record(scope.clubId, "announcement_published", {
      announcementId: saved.id,
      audienceType,
      audienceRef,
    });

    return saved;
  }

  async list(clubId: string, user: AuthUser): Promise<AnnouncementEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "announcements");
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      AnnouncementEntity,
    );

    const rows = await repo.find({
      where: { clubId: scope.clubId },
      order: { createdAt: "DESC" },
    });

    if (user.role !== "coach") {
      return rows;
    }

    const teamIds = await this.rbacService.listCoachTeamIds(user.sub, clubId);
    return rows.filter(
      (row) =>
        row.audienceType === "club" ||
        (row.audienceType === "team" && teamIds.includes(row.audienceRef)),
    );
  }

  async getShareText(
    clubId: string,
    user: AuthUser,
    announcementId: string,
  ): Promise<{ text: string }> {
    await this.featureGating.assertFeatureEnabled(clubId, "announcements");
    const announcements = await this.list(clubId, user);
    const announcement = announcements.find((row) => row.id === announcementId);

    if (!announcement) {
      throw new NotFoundException({
        code: "announcement_not_found",
        message: "Announcement not found",
      });
    }

    return {
      text: announcement.body,
    };
  }
}
