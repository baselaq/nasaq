import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ClubsService } from "../clubs/clubs.service.js";
import { ClubMembershipEntity } from "../clubs/entities/club-membership.entity.js";
import { MembersService } from "../members/members.service.js";
import { TeamsService } from "../teams/teams.service.js";
import {
  CHECKLIST_ITEM_IDS,
  type ChecklistItemId,
  type ChecklistItemState,
  type OnboardingChecklistSettings,
} from "./checklist.types.js";
import { buildActivityFeedSummary } from "../activity-feed/activity-feed-summary.js";
import { ActivityFeedService } from "../activity-feed/activity-feed.service.js";
import { DashboardStatsService } from "./dashboard-stats.service.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import type { DashboardResponseDto } from "./dto/dashboard-response.dto.js";
import {
  ActivityFeedItemDto,
  DashboardResponseDto as DashboardDto,
  QuickActionDto,
} from "./dto/dashboard-response.dto.js";

@Injectable()
export class DashboardService {
  constructor(
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(TeamsService) private readonly teamsService: TeamsService,
    @Inject(MembersService) private readonly membersService: MembersService,
    @Inject(DashboardStatsService)
    private readonly dashboardStatsService: DashboardStatsService,
    @Inject(ActivityFeedService)
    private readonly activityFeedService: ActivityFeedService,
    @InjectRepository(ClubMembershipEntity)
    private readonly membershipRepository: Repository<ClubMembershipEntity>,
  ) {}

  async getDashboard(
    clubId: string,
    user?: AuthUser,
    teamId?: string,
  ): Promise<DashboardResponseDto> {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    const scopedTeamId = teamId?.trim() || undefined;

    const [teamCount, memberCount, coachCount, upcomingEventsCount, outstandingFeesCount] =
      await Promise.all([
      this.teamsService.countByClub(clubId),
      scopedTeamId
        ? this.membersService
            .listByClub(clubId, { teamId: scopedTeamId, status: "active" })
            .then((rows) => rows.length)
        : this.membersService.countByClub(clubId),
      this.membershipRepository.count({
        where: { clubId, role: "coach" },
      }),
      this.dashboardStatsService.countUpcomingEvents(clubId, scopedTeamId),
      user?.role === "admin"
        ? this.dashboardStatsService.countOutstandingFees(clubId)
        : Promise.resolve(0),
    ]);

    const checklistSettings = this.readChecklistSettings(club.settings);
    const autoCompleted = this.detectAutoCompleted({
      teamCount,
      memberCount,
      eventCount: upcomingEventsCount,
      coachCount,
    });

    const checklist = CHECKLIST_ITEM_IDS.map((id) =>
      this.toChecklistItemState(id, checklistSettings, autoCompleted),
    );

    const feed = await this.activityFeedService.list(clubId, 20, scopedTeamId);

    return DashboardDto.build({
      stats: {
        membersCount: memberCount,
        upcomingEventsCount,
        outstandingFeesCount,
      },
      checklist,
      activityFeed: feed.map((event) => {
        const item = new ActivityFeedItemDto();
        item.id = event.id;
        item.type = event.type;
        item.summary = buildActivityFeedSummary(event.type, event.payload);
        item.payload = event.payload;
        item.createdAt = event.createdAt.toISOString();
        return item;
      }),
      quickActions: this.buildQuickActions(user),
    });
  }

  private buildQuickActions(user?: AuthUser): QuickActionDto[] {
    const actions =
      user?.role === "coach"
        ? [
            { id: "create-event", label: "Create event", route: "/event-form" },
            {
              id: "announce",
              label: "Announce",
              route: "/announcement-form",
            },
          ]
        : [
            { id: "add-member", label: "Add member", route: "/member-form" },
            { id: "record-payment", label: "Record payment", route: "/(tabs)/fees" },
            { id: "create-event", label: "Create event", route: "/event-form" },
            {
              id: "announce",
              label: "Announce",
              route: "/announcement-form",
            },
          ];

    return actions.map((action) => {
      const row = new QuickActionDto();
      row.id = action.id;
      row.label = action.label;
      row.route = action.route;
      return row;
    });
  }

  async dismissChecklistItem(
    clubId: string,
    itemId: ChecklistItemId,
  ): Promise<DashboardResponseDto> {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    const checklistSettings = this.readChecklistSettings(club.settings);
    if (!checklistSettings.dismissed.includes(itemId)) {
      checklistSettings.dismissed.push(itemId);
    }

    await this.clubsService.updateSettings(clubId, {
      ...(club.settings ?? {}),
      onboarding_checklist: checklistSettings,
    });

    return this.getDashboard(clubId);
  }

  private readChecklistSettings(
    settings: Record<string, unknown> | null | undefined,
  ): OnboardingChecklistSettings {
    const raw = settings?.onboarding_checklist;
    if (
      typeof raw === "object" &&
      raw !== null &&
      Array.isArray((raw as OnboardingChecklistSettings).dismissed)
    ) {
      const dismissed = (raw as OnboardingChecklistSettings).dismissed.filter(
        (id): id is ChecklistItemId =>
          CHECKLIST_ITEM_IDS.includes(id as ChecklistItemId),
      );
      return { dismissed };
    }

    return { dismissed: [] };
  }

  private detectAutoCompleted(input: {
    teamCount: number;
    memberCount: number;
    eventCount: number;
    coachCount: number;
  }): Set<ChecklistItemId> {
    const completed = new Set<ChecklistItemId>();

    if (input.teamCount > 0) {
      completed.add("create-first-team");
    }
    if (input.memberCount > 0) {
      completed.add("import-members");
    }
    if (input.eventCount > 0) {
      completed.add("create-first-event");
    }
    if (input.coachCount > 0) {
      completed.add("invite-coach");
    }

    return completed;
  }

  private toChecklistItemState(
    id: ChecklistItemId,
    settings: OnboardingChecklistSettings,
    autoCompleted: Set<ChecklistItemId>,
  ): ChecklistItemState {
    const completed = autoCompleted.has(id);
    const dismissed = settings.dismissed.includes(id);

    return { id, completed, dismissed };
  }
}
