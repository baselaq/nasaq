import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { FeatureGatingService } from "../shared/services/feature-gating.service.js";
import {
  ANNOUNCEMENT_PUBLISHED_EVENT,
  type AnnouncementPublishedEvent,
} from "../shared/events/announcement.events.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { RbacService } from "../rbac/rbac.service.js";
import type { CreateAnnouncementDto } from "./dto/create-announcement.dto.js";
import type { AnnouncementEntity } from "./entities/announcement.entity.js";
import {
  ANNOUNCEMENTS_REPOSITORY,
  type AnnouncementsRepository,
} from "./repositories/announcements.repository.interface.js";

@Injectable()
export class AnnouncementsService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(ANNOUNCEMENTS_REPOSITORY)
    private readonly announcementsRepository: AnnouncementsRepository,
    @Inject(FeatureGatingService)
    private readonly featureGating: FeatureGatingService,
    @Inject(RbacService) private readonly rbacService: RbacService,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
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

    const saved = await this.announcementsRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      authorUserId: user.sub,
      audienceType,
      audienceRef,
      body: body.body.trim(),
    });

    this.eventEmitter.emit(
      ANNOUNCEMENT_PUBLISHED_EVENT,
      {
        clubId: scope.clubId,
        announcementId: saved.id,
        audienceType,
        audienceRef,
      } satisfies AnnouncementPublishedEvent,
    );

    return saved;
  }

  async list(clubId: string, user: AuthUser): Promise<AnnouncementEntity[]> {
    await this.featureGating.assertFeatureEnabled(clubId, "announcements");
    const scope = await this.tenantScopeService.resolve(clubId);
    const rows = await this.announcementsRepository.listByClubId(
      scope.databaseName,
      scope.clubId,
    );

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
