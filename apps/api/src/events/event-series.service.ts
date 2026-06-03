import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { RbacService } from "../rbac/rbac.service.js";
import type { CreateEventSeriesDto } from "./dto/create-event-series.dto.js";
import type { SeriesScope } from "./dto/series-scope.dto.js";
import type { EventEntity } from "./entities/event.entity.js";
import {
  EVENTS_REPOSITORY,
  type EventsRepository,
  type SaveEventInput,
} from "./repositories/events.repository.interface.js";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class EventSeriesService {
  constructor(
    @Inject(EVENTS_REPOSITORY)
    private readonly eventsRepository: EventsRepository,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(RbacService) private readonly rbacService: RbacService,
  ) {}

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
    const weekCount =
      body.weekCount ??
      Math.min(
        8,
        Math.max(
          1,
          Math.floor((seriesEnd.getTime() - seriesStart.getTime()) / WEEK_MS) + 1,
        ),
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

    const instances: SaveEventInput[] = [];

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

  async resolveSeriesTargets(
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
}
