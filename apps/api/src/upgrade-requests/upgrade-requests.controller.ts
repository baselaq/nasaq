import { Controller, Inject, Post, UseGuards } from "@nestjs/common";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { UpgradeRequestsService } from "./upgrade-requests.service.js";

@Controller("upgrade-requests")
export class UpgradeRequestsController {
  constructor(
    @Inject(UpgradeRequestsService)
    private readonly upgradeRequestsService: UpgradeRequestsService,
  ) {}

  @Post()
  @Roles("admin")
  create(@ActiveClubId() clubId: string) {
    return this.upgradeRequestsService.createRequest(clubId);
  }
}
