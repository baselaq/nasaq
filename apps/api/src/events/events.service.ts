import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { ActivityFeedService } from "../activity-feed/activity-feed.service.js";
import { PushService } from "../push/push.service.js";
import { MagicLinkService } from "../shared/services/magic-link.service.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { RbacService } from "../rbac/rbac.service.js";
import {
  MEMBERS_REPOSITORY,
  type MembersRepository,
} from "../members/repositories/members.repository.interface.js";
import type { CreateEventDto } from "./dto/create-event.dto.js";
import type { UpdateEventDto } from "./dto/update-event.dto.js";
import type { CreateEventSeriesDto } from "./dto/create-event-series.dto.js";
import type { ListEventsQueryDto } from "./dto/list-events-query.dto.js";
import type { SeriesScope } from "./dto/series-scope.dto.js";
import type { EventEntity } from "./entities/event.entity.js";
import type { RsvpStatus } from "./entities/rsvp.entity.js";
import {
  EVENTS_REPOSITORY,
  type EventsRepository,
} from "./repositories/events.repository.interface.js";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class EventsService {
  constructor(
    @Inject(EVENTS_REPOSITORY)
    private readonly eventsRepository: EventsRepository,
    @Inject(MEMBERS_REPOSITORY)
    private readonly membersRepository: MembersRepository,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(RbacService) private readonly rbacService: RbacService,
    @Inject(MagicLinkService) private readonly magicLinkService: MagicLinkService,
    @Inject(ActivityFeedService)
    private readonly activityFeed: ActivityFeedService,
    @Inject(PushService) private readonly pushService: PushService,
  ) {}

  async list(
    clubId: string,
    user: AuthUser,
    query: ListEventsQueryDto,
  ): Promise<EventEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const assignedTeamIds = await this.rbacService.listCoachTeamIds(
      user.sub,
      clubId,
    );

    if (user.role === "coach" && assignedTeamIds.length === 0) {
      return [];
    }

    const teamIds = this.rbacService.filterTeamIdsForCoach(
      user,
      assignedTeamIds,
      query.teamId,
    );

    return this.eventsRepository.findByClubId(scope.databaseName, scope.clubId, {
      teamIds,
      type: query.type,
      from: query.from ? new Date(query.from) : undefined,
      to: query.to ? new Date(query.to) : undefined,
    });
  }

  async getById(
    clubId: string,
    user: AuthUser,
    eventId: string,
  ): Promise<EventEntity> {
    const event = await this.findEventOrThrow(clubId, eventId);
    await this.rbacService.assertCoachCanAccessEvent(
      user,
      clubId,
      event.teamId,
    );
    return event;
  }

  async create(
    clubId: string,
    user: AuthUser,
    body: CreateEventDto,
  ): Promise<EventEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const teamId = body.teamId ?? null;
    await this.rbacService.assertCoachCanAccessTeam(user, clubId, teamId);

    this.assertValidRange(body.startAt, body.endAt);

    const event = await this.eventsRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      teamId,
      seriesId: null,
      type: body.type,
      title: body.title.trim(),
      startAt: new Date(body.startAt),
      endAt: new Date(body.endAt),
      location: body.location?.trim() ?? null,
      mapsUrl: body.mapsUrl?.trim() ?? null,
    });

    await this.activityFeed.record(scope.clubId, "event_created", {
      eventId: event.id,
      title: event.title,
      teamId: event.teamId,
    });
    await this.pushService.notifyClubAdmins(
      scope.clubId,
      "حدث جديد",
      event.title,
      { eventId: event.id },
    );

    return event;
  }

  async createSeries(
    clubId: string,
    user: AuthUser,
    body: CreateEventSeriesDto,
  ): Promise<EventEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const teamId = body.teamId ?? null;
    await this.rbacService.assertCoachCanAccessTeam(user, clubId, teamId);

    const seriesStart = new Date(body.seriesStart);
    const seriesEnd = new Date(body.seriesEnd);
    if (seriesEnd <= seriesStart) {
      throw new BadRequestException({
        code: "invalid_series_range",
        message: "seriesEnd must be after seriesStart",
      });
    }

    const durationMs = seriesEnd.getTime() - seriesStart.getTime();
    const weekCount = body.weekCount ?? Math.min(
      8,
      Math.max(1, Math.floor((seriesEnd.getTime() - seriesStart.getTime()) / WEEK_MS) + 1),
    );

    const series = await this.eventsRepository.saveSeries(scope.databaseName, {
      clubId: scope.clubId,
      teamId,
      type: body.type,
      title: body.title.trim(),
      location: body.location?.trim() ?? null,
      mapsUrl: body.mapsUrl?.trim() ?? null,
      rrule: body.rrule ?? "FREQ=WEEKLY",
      seriesStart,
      seriesEnd,
    });

    const instances: Parameters<EventsRepository["saveMany"]>[1] = [];

    for (let week = 0; week < weekCount; week += 1) {
      const startAt = new Date(seriesStart.getTime() + week * WEEK_MS);
      const endAt = new Date(startAt.getTime() + durationMs);

      instances.push({
        clubId: scope.clubId,
        teamId,
        seriesId: series.id,
        type: body.type,
        title: body.title.trim(),
        startAt,
        endAt,
        location: body.location?.trim() ?? null,
        mapsUrl: body.mapsUrl?.trim() ?? null,
      });
    }

    return this.eventsRepository.saveMany(scope.databaseName, instances);
  }

  async update(
    clubId: string,
    user: AuthUser,
    eventId: string,
    body: UpdateEventDto,
    seriesScope: SeriesScope = "one",
  ): Promise<EventEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const existing = await this.findEventOrThrow(clubId, eventId);
    await this.rbacService.assertCoachCanAccessEvent(
      user,
      clubId,
      existing.teamId,
    );

    const teamId =
      body.teamId !== undefined ? (body.teamId ?? null) : existing.teamId;
    await this.rbacService.assertCoachCanAccessTeam(user, clubId, teamId);

    if (body.startAt && body.endAt) {
      this.assertValidRange(body.startAt, body.endAt);
    }

    const patch: Partial<{
      teamId: string | null;
      type: EventEntity["type"];
      title: string;
      startAt: Date;
      endAt: Date;
      location: string | null;
      mapsUrl: string | null;
    }> = {};

    if (body.teamId !== undefined) {
      patch.teamId = teamId;
    }
    if (body.type !== undefined) {
      patch.type = body.type;
    }
    if (body.title !== undefined) {
      patch.title = body.title.trim();
    }
    if (body.startAt !== undefined) {
      patch.startAt = new Date(body.startAt);
    }
    if (body.endAt !== undefined) {
      patch.endAt = new Date(body.endAt);
    }
    if (body.location !== undefined) {
      patch.location = body.location?.trim() ?? null;
    }
    if (body.mapsUrl !== undefined) {
      patch.mapsUrl = body.mapsUrl?.trim() ?? null;
    }

    const targets = await this.resolveSeriesTargets(
      scope.databaseName,
      scope.clubId,
      existing,
      seriesScope,
    );

    const updated: EventEntity[] = [];
    for (const target of targets) {
      const row = await this.eventsRepository.update(
        scope.databaseName,
        target.id,
        scope.clubId,
        patch,
      );
      if (row) {
        updated.push(row);
      }
    }

    if (updated.length === 0) {
      throw new NotFoundException({
        code: "event_not_found",
        message: "Event not found",
      });
    }

    return updated;
  }

  async remove(
    clubId: string,
    user: AuthUser,
    eventId: string,
    seriesScope: SeriesScope = "one",
  ): Promise<{ deletedCount: number }> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const existing = await this.findEventOrThrow(clubId, eventId);
    await this.rbacService.assertCoachCanAccessEvent(
      user,
      clubId,
      existing.teamId,
    );

    const targets = await this.resolveSeriesTargets(
      scope.databaseName,
      scope.clubId,
      existing,
      seriesScope,
    );

    const deletedCount = await this.eventsRepository.deleteMany(
      scope.databaseName,
      targets.map((event) => event.id),
      scope.clubId,
    );

    if (deletedCount === 0) {
      throw new NotFoundException({
        code: "event_not_found",
        message: "Event not found",
      });
    }

    return { deletedCount };
  }

  async setStaffRsvp(
    clubId: string,
    user: AuthUser,
    eventId: string,
    memberId: string,
    status: RsvpStatus,
  ) {
    const scope = await this.tenantScopeService.resolve(clubId);
    const event = await this.findEventOrThrow(clubId, eventId);
    await this.rbacService.assertCoachCanAccessEvent(
      user,
      clubId,
      event.teamId,
    );

    const member = await this.membersRepository.findByIdAndClubId(
      scope.databaseName,
      memberId,
      scope.clubId,
    );

    if (!member) {
      throw new NotFoundException({
        code: "member_not_found",
        message: "Member not found",
      });
    }

    return this.eventsRepository.setRsvp(
      scope.databaseName,
      eventId,
      memberId,
      status,
    );
  }

  private async resolveSeriesTargets(
    databaseName: string,
    clubId: string,
    event: EventEntity,
    seriesScope: SeriesScope,
  ): Promise<EventEntity[]> {
    if (!event.seriesId || seriesScope === "one") {
      return [event];
    }

    if (seriesScope === "all") {
      return this.eventsRepository.findBySeriesId(
        databaseName,
        event.seriesId,
        clubId,
      );
    }

    return this.eventsRepository.findBySeriesId(
      databaseName,
      event.seriesId,
      clubId,
      event.startAt,
    );
  }

  async createRsvpLink(
    clubId: string,
    eventId: string,
    memberId: string,
  ): Promise<{ token: string; urlPath: string }> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const event = await this.findEventOrThrow(clubId, eventId);
    const member = await this.membersRepository.findByIdAndClubId(
      scope.databaseName,
      memberId,
      scope.clubId,
    );

    if (!member) {
      throw new NotFoundException({
        code: "member_not_found",
        message: "Member not found",
      });
    }

    const token = this.magicLinkService.sign({
      purpose: "rsvp",
      clubId: scope.clubId,
      eventId: event.id,
      memberId,
    });

    return {
      token,
      urlPath: `/rsvp/${token}`,
    };
  }

  async getPublicRsvp(token: string) {
    const payload = this.magicLinkService.verify(token);
    if (payload.purpose !== "rsvp" || !payload.eventId || !payload.memberId) {
      throw new BadRequestException({
        code: "invalid_magic_link",
        message: "Invalid RSVP link",
      });
    }

    const scope = await this.tenantScopeService.resolve(payload.clubId);
    const event = await this.eventsRepository.findByIdAndClubId(
      scope.databaseName,
      payload.eventId,
      scope.clubId,
    );

    if (!event) {
      throw new NotFoundException({
        code: "event_not_found",
        message: "Event not found",
      });
    }

    const member = await this.membersRepository.findByIdAndClubId(
      scope.databaseName,
      payload.memberId,
      scope.clubId,
    );

    const rsvp = await this.eventsRepository.findRsvp(
      scope.databaseName,
      payload.eventId,
      payload.memberId,
    );

    return { event, member, rsvp };
  }

  async setRsvpFromToken(token: string, status: RsvpStatus) {
    const payload = this.magicLinkService.verify(token);
    if (payload.purpose !== "rsvp" || !payload.eventId || !payload.memberId) {
      throw new BadRequestException({
        code: "invalid_magic_link",
        message: "Invalid RSVP link",
      });
    }

    const scope = await this.tenantScopeService.resolve(payload.clubId);
    const event = await this.findEventOrThrow(payload.clubId, payload.eventId);

    const rsvp = await this.eventsRepository.setRsvp(
      scope.databaseName,
      payload.eventId,
      payload.memberId,
      status,
    );

    await this.activityFeed.record(payload.clubId, "rsvp_received", {
      eventId: payload.eventId,
      memberId: payload.memberId,
      status,
      teamId: event.teamId,
    });
    await this.pushService.notifyClubAdmins(
      payload.clubId,
      "تأكيد حضور",
      `RSVP: ${status}`,
      { eventId: payload.eventId },
    );

    return rsvp;
  }

  async getRsvpSummary(clubId: string, eventId: string) {
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.findEventOrThrow(clubId, eventId);
    return this.eventsRepository.getRsvpSummary(scope.databaseName, eventId);
  }

  private async findEventOrThrow(
    clubId: string,
    eventId: string,
  ): Promise<EventEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const event = await this.eventsRepository.findByIdAndClubId(
      scope.databaseName,
      eventId,
      scope.clubId,
    );

    if (!event) {
      throw new NotFoundException({
        code: "event_not_found",
        message: "Event not found",
      });
    }

    return event;
  }

  private assertValidRange(startAt: string, endAt: string): void {
    const start = new Date(startAt);
    const end = new Date(endAt);
    if (end <= start) {
      throw new BadRequestException({
        code: "invalid_event_range",
        message: "endAt must be after startAt",
      });
    }
  }
}
