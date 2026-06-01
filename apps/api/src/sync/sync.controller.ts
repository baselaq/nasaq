import { Controller, Get, Inject } from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { SyncService } from "./sync.service.js";

/**
 * Bulk read endpoints for mobile offline cache.
 * Writes (attendance, etc.) should be queued client-side and replayed when online.
 */
@Controller("sync")
@Roles("admin", "coach")
export class SyncController {
  constructor(@Inject(SyncService) private readonly syncService: SyncService) {}

  @Get("roster")
  getRoster(@ActiveClubId() clubId: string) {
    return this.syncService.getRoster(clubId);
  }

  @Get("events")
  getEvents(@ActiveClubId() clubId: string) {
    return this.syncService.getEvents(clubId);
  }
}
