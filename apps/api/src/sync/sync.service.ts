import { Inject, Injectable } from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { MembersService } from "../members/members.service.js";
import {
  EVENTS_REPOSITORY,
  type EventsRepository,
} from "../events/repositories/events.repository.interface.js";

@Injectable()
export class SyncService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(MembersService) private readonly membersService: MembersService,
    @Inject(EVENTS_REPOSITORY)
    private readonly eventsRepository: EventsRepository,
  ) {}

  async getRoster(clubId: string) {
    const members = await this.membersService.listByClub(clubId, {
      status: "active",
    });

    return {
      syncedAt: new Date().toISOString(),
      members: members.map((member) => ({
        id: member.id,
        name: member.name,
        dob: member.dob,
        contactPhone: member.contactPhone,
        guardianPhone: member.guardianPhone,
        sport: member.sport,
        teamIds: member.teams?.map((team) => team.id) ?? [],
      })),
    };
  }

  async getEvents(clubId: string) {
    const scope = await this.tenantScopeService.resolve(clubId);
    const events = await this.eventsRepository.findByClubId(
      scope.databaseName,
      scope.clubId,
      {},
    );

    return {
      syncedAt: new Date().toISOString(),
      events: events.map((event) => ({
        id: event.id,
        teamId: event.teamId,
        type: event.type,
        title: event.title,
        startAt: event.startAt.toISOString(),
        endAt: event.endAt.toISOString(),
        location: event.location,
        mapsUrl: event.mapsUrl,
      })),
    };
  }
}
