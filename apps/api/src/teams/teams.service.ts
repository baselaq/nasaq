import {
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { canAddTeam } from "@nasaq/domain";
import { ClubsService } from "../clubs/clubs.service.js";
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
  ) {}

  listByClub(clubId: string): Promise<TeamEntity[]> {
    return this.teamsRepository.findByClubId(clubId);
  }

  countByClub(clubId: string): Promise<number> {
    return this.teamsRepository.countByClubId(clubId);
  }

  async create(clubId: string, name: string): Promise<TeamEntity> {
    await this.assertCanAddTeam(clubId);
    return this.teamsRepository.save({ clubId, name: name.trim() });
  }

  async update(
    clubId: string,
    teamId: string,
    name: string,
  ): Promise<TeamEntity> {
    const team = await this.teamsRepository.updateName(
      teamId,
      clubId,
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
    const deleted = await this.teamsRepository.deleteByIdAndClubId(
      teamId,
      clubId,
    );

    if (!deleted) {
      throw new NotFoundException({
        code: "team_not_found",
        message: "Team not found",
      });
    }
  }

  private async assertCanAddTeam(clubId: string): Promise<void> {
    const club = await this.clubsService.findById(clubId);
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    const teamCount = await this.teamsRepository.countByClubId(clubId);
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
