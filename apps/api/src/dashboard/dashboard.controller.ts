import { Body, Controller, Get, Inject, Patch, Query } from "@nestjs/common";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { DashboardService } from "./dashboard.service.js";
import { DismissChecklistItemDto } from "./dto/dismiss-checklist-item.dto.js";
import type { DashboardResponseDto } from "./dto/dashboard-response.dto.js";

@Controller("dashboard")
@Roles("admin", "coach")
export class DashboardController {
  constructor(
    @Inject(DashboardService) private readonly dashboardService: DashboardService,
  ) {}

  @Get()
  getDashboard(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
    @Query("teamId") teamId?: string,
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboard(clubId, user, teamId);
  }

  @Patch("checklist")
  @Roles("admin")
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
