import {
  BadRequestException,
  GoneException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { canAddMember, validateCreateMemberInput } from "@nasaq/domain";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import { MagicLinkService } from "../shared/services/magic-link.service.js";
import { MemberRegistrationTokenEntity } from "./entities/member-registration-token.entity.js";
import type { ImportMemberRowDto } from "./dto/import-members.dto.js";
import type { RegisterMemberDto } from "./dto/register-member.dto.js";
import { membersToCsv } from "./utils/csv.util.js";
import { ActivityFeedService } from "../activity-feed/activity-feed.service.js";
import { ClubsService } from "../clubs/clubs.service.js";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { DomainException } from "../shared/exceptions/domain.exception.js";
import {
  TEAMS_REPOSITORY,
  type TeamsRepository,
} from "../teams/repositories/teams.repository.interface.js";
import type { CreateMemberDto } from "./dto/create-member.dto.js";
import type { ListMembersQueryDto } from "./dto/list-members-query.dto.js";
import type { UpdateMemberDto } from "./dto/update-member.dto.js";
import type { MemberEntity } from "./entities/member.entity.js";
import {
  MEMBERS_REPOSITORY,
  type ListMembersFilters,
  type MembersRepository,
} from "./repositories/members.repository.interface.js";

@Injectable()
export class MembersService {
  constructor(
    @Inject(MEMBERS_REPOSITORY)
    private readonly membersRepository: MembersRepository,
    @Inject(TEAMS_REPOSITORY)
    private readonly teamsRepository: TeamsRepository,
    @Inject(ClubsService) private readonly clubsService: ClubsService,
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
    @Inject(MagicLinkService) private readonly magicLinkService: MagicLinkService,
    @Inject(ActivityFeedService)
    private readonly activityFeed: ActivityFeedService,
  ) {}

  async countByClub(clubId: string): Promise<number> {
    const scope = await this.tenantScopeService.resolve(clubId);
    return this.membersRepository.countByClubId(scope.databaseName, scope.clubId);
  }

  async listByClub(
    clubId: string,
    query: ListMembersQueryDto,
  ): Promise<MemberEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const filters: ListMembersFilters = {
      search: query.search,
      sport: query.sport,
      teamId: query.teamId,
      status: query.status,
    };

    return this.membersRepository.findByClubId(
      scope.databaseName,
      scope.clubId,
      filters,
    );
  }

  async getById(clubId: string, memberId: string): Promise<MemberEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const member = await this.membersRepository.findByIdAndClubId(
      scope.databaseName,
      memberId,
      scope.clubId,
    );

    if (!member) {
      throw new NotFoundException({
        code: "member_not_found",
        message: "Member not found",
      });
    }

    return member;
  }

  async create(clubId: string, body: CreateMemberDto): Promise<MemberEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    await this.assertCanAddMember(scope);

    const guardianPhone = body.guardianPhone?.trim() || null;
    this.assertGuardianRule(body.dob, guardianPhone);
    await this.assertTeamIds(scope, body.teamIds ?? []);

    const member = await this.membersRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      name: body.name.trim(),
      dob: body.dob,
      contactPhone: body.contactPhone.trim(),
      guardianPhone,
      sport: body.sport.trim(),
      status: body.status ?? "active",
      teamIds: body.teamIds ?? [],
    });

    await this.activityFeed.record(scope.clubId, "member_created", {
      memberId: member.id,
      name: member.name,
      teamIds: member.teamIds ?? [],
    });

    return member;
  }

  async update(
    clubId: string,
    memberId: string,
    body: UpdateMemberDto,
  ): Promise<MemberEntity> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const existing = await this.getById(clubId, memberId);
    const dob = body.dob ?? existing.dob;
    const guardianPhone =
      body.guardianPhone !== undefined
        ? body.guardianPhone?.trim() || null
        : existing.guardianPhone;

    this.assertGuardianRule(dob, guardianPhone);

    if (body.teamIds !== undefined) {
      await this.assertTeamIds(scope, body.teamIds);
    }

    const updated = await this.membersRepository.update(
      scope.databaseName,
      memberId,
      scope.clubId,
      {
        name: body.name?.trim(),
        dob: body.dob,
        contactPhone: body.contactPhone?.trim(),
        guardianPhone:
          body.guardianPhone !== undefined ? guardianPhone : undefined,
        sport: body.sport?.trim(),
        status: body.status,
        teamIds: body.teamIds,
      },
    );

    if (!updated) {
      throw new NotFoundException({
        code: "member_not_found",
        message: "Member not found",
      });
    }

    return updated;
  }

  private assertGuardianRule(dob: string, guardianPhone: string | null): void {
    const validation = validateCreateMemberInput({ dob, guardianPhone });

    if (!validation.ok) {
      throw new DomainException(
        validation.code,
        "Guardian phone is required for members under 18",
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async assertTeamIds(
    scope: { clubId: string; databaseName: string },
    teamIds: string[],
  ): Promise<void> {
    if (teamIds.length === 0) {
      return;
    }

    const uniqueTeamIds = [...new Set(teamIds)];

    for (const teamId of uniqueTeamIds) {
      const team = await this.teamsRepository.findByIdAndClubId(
        scope.databaseName,
        teamId,
        scope.clubId,
      );
      if (!team) {
        throw new BadRequestException({
          code: "invalid_team",
          message: "One or more teams do not belong to this club",
        });
      }
    }
  }

  async exportCsv(clubId: string): Promise<string> {
    const members = await this.listByClub(clubId, {});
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

        const teamIds = this.resolveTeamNames(row.teamNames, teamIdByName, errors, rowNumber);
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

  async createRegistrationLink(clubId: string) {
    const scope = await this.tenantScopeService.resolve(clubId);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const opaque = this.magicLinkService.generateOpaqueToken();
    const tokenHash = this.magicLinkService.hashOpaqueToken(opaque);

    const repository = await this.tenantConnections.getRepository(
      scope.databaseName,
      MemberRegistrationTokenEntity,
    );

    const saved = await repository.save(
      repository.create({
        clubId: scope.clubId,
        tokenHash,
        expiresAt,
      }),
    );

    const token = this.magicLinkService.sign(
      {
        purpose: "registration",
        clubId: scope.clubId,
        tokenId: saved.id,
      },
      7 * 24 * 60 * 60,
    );

    return {
      token,
      urlPath: `/platform/register/${token}`,
      expiresAt: expiresAt.toISOString(),
    };
  }

  async registerWithToken(token: string, body: RegisterMemberDto) {
    const payload = this.magicLinkService.verify(token);
    if (payload.purpose !== "registration" || !payload.tokenId) {
      throw new BadRequestException({
        code: "invalid_registration_link",
        message: "Registration link is invalid",
      });
    }

    const scope = await this.tenantScopeService.resolve(payload.clubId);
    const repository = await this.tenantConnections.getRepository(
      scope.databaseName,
      MemberRegistrationTokenEntity,
    );

    const registrationToken = await repository.findOne({
      where: { id: payload.tokenId, clubId: scope.clubId },
    });

    if (!registrationToken) {
      throw new NotFoundException({
        code: "registration_token_not_found",
        message: "Registration link is invalid",
      });
    }

    if (registrationToken.usedAt) {
      throw new GoneException({
        code: "registration_token_used",
        message: "Registration link has already been used",
      });
    }

    if (registrationToken.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException({
        code: "registration_token_expired",
        message: "Registration link has expired",
      });
    }

    const guardianPhone = body.guardianPhone?.trim() || null;
    this.assertGuardianRule(body.dob, guardianPhone);
    await this.assertCanAddMember(scope);

    const member = await this.membersRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      name: body.name.trim(),
      dob: body.dob,
      contactPhone: body.contactPhone.trim(),
      guardianPhone,
      sport: body.sport.trim(),
      status: "pending",
      teamIds: [],
    });

    registrationToken.usedAt = new Date();
    await repository.save(registrationToken);

    await this.activityFeed.record(scope.clubId, "member_self_registered", {
      memberId: member.id,
      name: member.name,
      teamIds: member.teamIds ?? [],
    });

    return member;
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
