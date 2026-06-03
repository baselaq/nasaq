import { describe, expect, it, vi } from "vitest";
import { Test } from "@nestjs/testing";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { EventsService } from "../src/events/events.service.js";
import {
  EVENTS_REPOSITORY,
  type EventsRepository,
} from "../src/events/repositories/events.repository.interface.js";
import { MEMBERS_REPOSITORY } from "../src/members/repositories/members.repository.interface.js";
import { TenantScopeService } from "../src/clubs/tenant-scope.service.js";
import { RbacService } from "../src/rbac/rbac.service.js";
import { MagicLinkService } from "../src/shared/services/magic-link.service.js";
import { EventSeriesService } from "../src/events/event-series.service.js";

describe("EventsService", () => {
  it("creates an event and emits domain event", async () => {
    const savedEvent = {
      id: "event-1",
      clubId: "club-1",
      teamId: null,
      seriesId: null,
      type: "training" as const,
      title: "Practice",
      startAt: new Date("2026-06-01T10:00:00Z"),
      endAt: new Date("2026-06-01T11:00:00Z"),
      location: null,
      mapsUrl: null,
    };

    const eventsRepository: EventsRepository = {
      findByClubId: vi.fn(),
      findByIdAndClubId: vi.fn(),
      save: vi.fn().mockResolvedValue(savedEvent),
      saveMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findBySeriesId: vi.fn(),
      deleteMany: vi.fn(),
      saveSeries: vi.fn(),
      setRsvp: vi.fn(),
      findRsvp: vi.fn(),
      getRsvpSummary: vi.fn(),
    };

    const emit = vi.fn();

    const moduleRef = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: EVENTS_REPOSITORY, useValue: eventsRepository },
        { provide: MEMBERS_REPOSITORY, useValue: {} },
        {
          provide: TenantScopeService,
          useValue: {
            resolve: vi.fn().mockResolvedValue({
              clubId: "club-1",
              databaseName: "nasaq_club1",
            }),
          },
        },
        {
          provide: RbacService,
          useValue: {
            assertCoachCanAccessTeam: vi.fn(),
            listCoachTeamIds: vi.fn(),
            filterTeamIdsForCoach: vi.fn(),
          },
        },
        { provide: MagicLinkService, useValue: { sign: vi.fn(), verify: vi.fn() } },
        { provide: EventEmitter2, useValue: { emit } },
        {
          provide: EventSeriesService,
          useValue: { createSeries: vi.fn(), resolveSeriesTargets: vi.fn() },
        },
      ],
    }).compile();

    const service = moduleRef.get(EventsService);
    const result = await service.create("club-1", {
      sub: "user-1",
      role: "admin",
      club_id: "club-1",
    }, {
      type: "training",
      title: "Practice",
      startAt: "2026-06-01T10:00:00Z",
      endAt: "2026-06-01T11:00:00Z",
    });

    expect(result).toEqual(savedEvent);
    expect(emit).toHaveBeenCalledWith("event.created", expect.objectContaining({
      clubId: "club-1",
      eventId: "event-1",
    }));
  });
});
