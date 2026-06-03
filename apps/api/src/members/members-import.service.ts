import {
  BadRequestException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { canAddMember, validateCreateMemberInput } from "@nasaq/domain";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { DomainException } from "../shared/exceptions/domain.exception.js";
import {
  TEAMS_REPOSITORY,
  type TeamsRepository,
} from "../teams/repositories/teams.repository.interface.js";
import type { ImportMemberRowDto } from "./dto/import-members.dto.js";
import { membersToCsv } from "./utils/csv.util.js";
import {
  MEMBERS_REPOSITORY,
  type MembersRepository,
} from "./repositories/members.repository.interface.js";

@Injectable()
export class MembersImportService {
  constructor(
    @Inject(MEMBERS_REPOSITORY)
    private readonly membersRepository: MembersRepository,
    @Inject(TEAMS_REPOSITORY)
    private readonly teamsRepository: TeamsRepository,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
  ) {}

  async exportCsv(clubId: string): Promise<string> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const members = await this.membersRepository.findByClubId(
      scope.databaseName,
      scope.clubId,
      {},
    );
    return membersToCsv(members);
  }

  async importRows(clubId: string, rows: ImportMemberRowDto[]) {
    const scope = await this.tenantScopeService.resolve(clubId);
    const teams = await this.teamsRepository.findByClubId(
      scope.databaseName,
      scope.clubId,
    );
    const teamIdByName = new Map(
      teams.map((team) => [team.name.toLowerCase(), team.id]),
    );

    const errors: Array<{ row: number; field: string; message: string }> = [];
    let importedCount = 0;

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index]!;
      const rowNumber = index + 1;

      try {
        const guardianPhone = row.guardianPhone?.trim() || null;
        const validation = validateCreateMemberInput({
          dob: row.dob,
          guardianPhone,
        });

        if (!validation.ok) {
          errors.push({
            row: rowNumber,
            field: "guardianPhone",
            message: "Guardian phone is required for members under 18",
          });
          continue;
        }

        const teamIds = this.resolveTeamNames(
          row.teamNames,
          teamIdByName,
          errors,
          rowNumber,
        );
        if (teamIds === null) {
          continue;
        }

        await this.assertCanAddMember(scope);

        await this.membersRepository.save(scope.databaseName, {
          clubId: scope.clubId,
          name: row.name.trim(),
          dob: row.dob,
          contactPhone: row.contactPhone.trim(),
          guardianPhone,
          sport: row.sport.trim(),
          status: row.status ?? "active",
          teamIds,
        });

        importedCount += 1;
      } catch (error) {
        errors.push({
          row: rowNumber,
          field: "row",
          message:
            error instanceof Error ? error.message : "Failed to import row",
        });
      }
    }

    return { importedCount, errors };
  }

  private resolveTeamNames(
    teamNames: string | undefined,
    teamIdByName: Map<string, string>,
    errors: Array<{ row: number; field: string; message: string }>,
    rowNumber: number,
  ): string[] | null {
    if (!teamNames?.trim()) {
      return [];
    }

    const ids: string[] = [];

    for (const name of teamNames.split("|")) {
      const trimmed = name.trim().toLowerCase();
      if (!trimmed) {
        continue;
      }

      const teamId = teamIdByName.get(trimmed);
      if (!teamId) {
        errors.push({
          row: rowNumber,
          field: "teamNames",
          message: `Unknown team: ${name.trim()}`,
        });
        return null;
      }

      ids.push(teamId);
    }

    return [...new Set(ids)];
  }

  private async assertCanAddMember(scope: {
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

    const memberCount = await this.membersRepository.countByClubId(
      scope.databaseName,
      scope.clubId,
    );
    const gate = canAddMember({
      plan: club.plan,
      memberCount,
      teamCount: 0,
    });

    if (!gate.ok) {
      throw new DomainException(
        gate.code,
        "Member limit reached for your plan",
        HttpStatus.FORBIDDEN,
        gate.metadata,
      );
    }
  }
}
