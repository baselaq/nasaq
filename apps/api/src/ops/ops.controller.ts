import { Controller, Get, Inject, Query } from "@nestjs/common";
import { Roles } from "../shared/decorators/roles.decorator.js";
import { ClubsService } from "../clubs/clubs.service.js";
import type { ClubSummary } from "../clubs/repositories/clubs.repository.interface.js";
import { OpsListClubsQueryDto } from "./dto/ops-list-clubs-query.dto.js";

@Controller("ops")
@Roles("nasaq_admin")
export class OpsController {
  constructor(@Inject(ClubsService) private readonly clubsService: ClubsService) {}

  @Get("clubs")
  listClubs(@Query() query: OpsListClubsQueryDto): Promise<ClubSummary[]> {
    return this.clubsService.listSummaries(query.search);
  }
}
