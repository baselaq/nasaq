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

    return this.membersRepository.save(scope.databaseName, {
      clubId: scope.clubId,
      name: body.name.trim(),
      dob: body.dob,
      contactPhone: body.contactPhone.trim(),
      guardianPhone,
      sport: body.sport.trim(),
      status: body.status ?? "active",
      teamIds: body.teamIds ?? [],
    });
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
