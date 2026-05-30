import { Body, Controller, Get, Inject, Patch } from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { DashboardService } from "./dashboard.service.js";
import { DismissChecklistItemDto } from "./dto/dismiss-checklist-item.dto.js";
import type { DashboardResponseDto } from "./dto/dashboard-response.dto.js";

@Controller("dashboard")
@Roles("admin")
export class DashboardController {
  constructor(
    @Inject(DashboardService) private readonly dashboardService: DashboardService,
  ) {}

  @Get()
  getDashboard(@ActiveClubId() clubId: string): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboard(clubId);
  }

  @Patch("checklist")
  dismissChecklistItem(
    @ActiveClubId() clubId: string,
    @Body() body: DismissChecklistItemDto,
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.dismissChecklistItem(
      clubId,
      body.itemId,
    );
  }
}
