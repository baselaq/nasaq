import { Controller, Get, Inject } from "@nestjs/common";
import { MeTeamResponseDto } from "../auth/dto/me-team-response.dto.js";
import { ActiveClubId } from "../shared/decorators/active-club-id.decorator.js";
import { CurrentUser } from "../shared/decorators/current-user.decorator.js";
import { Roles } from "../shared/decorators/roles.decorator.js";
import type { AuthUser } from "../shared/types/auth-user.types.js";
import { RbacService } from "../rbac/rbac.service.js";
import { TeamsService } from "./teams.service.js";

@Controller("me")
export class MeTeamsController {
  constructor(
    @Inject(RbacService) private readonly rbacService: RbacService,
    @Inject(TeamsService) private readonly teamsService: TeamsService,
  ) {}

  @Get("teams")
  @Roles("admin", "coach")
  async getTeams(
    @ActiveClubId() clubId: string,
    @CurrentUser() user: AuthUser,
  ): Promise<MeTeamResponseDto[]> {
    if (user.role === "admin") {
      const teams = await this.teamsService.listByClub(clubId);
      return teams.map((team) => MeTeamResponseDto.fromEntity(team));
    }

    const teamIds = await this.rbacService.listCoachTeamIds(user.sub, clubId);
    const teams = await this.teamsService.listByClub(clubId);
    return teams
      .filter((team) => teamIds.includes(team.id))
      .map((team) => MeTeamResponseDto.fromEntity(team));
  }
}
