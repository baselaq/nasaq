import {
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { canAddTeam } from "@nasaq/domain";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { DomainException } from "../shared/exceptions/domain.exception.js";
import {
  TEAMS_REPOSITORY,
  type TeamsRepository,
} from "./repositories/teams.repository.interface.js";
import type { TeamEntity } from "./entities/team.entity.js";

@Injectable()
export class TeamsService {
  constructor(
    @Inject(TEAMS_REPOSITORY)
    private readonly teamsRepository: TeamsRepository,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
  ) {}

  async listByClub(clubId: string): Promise<TeamEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    return this.teamsRepository.findByClubId(scope.databaseName, scope.clubId);
  }

  async countByClub(clubId: string): Promise<number> {
    const scope = await this.tenantScopeService.resolve(clubId);
    return this.teamsRepository.countByClubId(scope.databaseName, scope.clubId);
  }

  async create(clubId: string, name: string): Promise<TeamEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.assertCanAddTeam(scope);
    return this.teamsRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      name: name.trim(),
    });
  }

  async update(
    clubId: string,
    teamId: string,
    name: string,
  ): Promise<TeamEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const team = await this.teamsRepository.updateName(
      scope.databaseName,
      teamId,
      scope.clubId,
      name.trim(),
    );

    if (!team) {
      throw new NotFoundException({
        code: "team_not_found",
        message: "Team not found",
      });
    }

    return team;
  }

  async remove(clubId: string, teamId: string): Promise<void> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const deleted = await this.teamsRepository.deleteByIdAndClubId(
      scope.databaseName,
      teamId,
      scope.clubId,
    );

    if (!deleted) {
      throw new NotFoundException({
        code: "team_not_found",
        message: "Team not found",
      });
    }
  }

  private async assertCanAddTeam(scope: {
    clubId: string;
    databaseName: string;
  }): Promise<void> {
    const club = await this.clubsService.findById(scope.clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    const teamCount = await this.teamsRepository.countByClubId(
      scope.databaseName,
      scope.clubId,
    );
    const gate = canAddTeam({
      plan: club.plan,
      memberCount: 0,
      teamCount,
    });

    if (!gate.ok) {
      throw new DomainException(
        gate.code,
        "Team limit reached for your plan",
        HttpStatus.FORBIDDEN,
        gate.metadata,
      );
    }
  }
}
