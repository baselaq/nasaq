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
import { EventEmitter2 } from "@nestjs/event-emitter";
import {
  MEMBER_CREATED_EVENT,
  MEMBER_SELF_REGISTERED_EVENT,
  type MemberCreatedEvent,
  type MemberSelfRegisteredEvent,
} from "../shared/events/member.events.js";
import { MembersImportService } from "./members-import.service.js";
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
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
    @Inject(MembersImportService)
    private readonly membersImportService: MembersImportService,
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

    this.eventEmitter.emit(
      MEMBER_CREATED_EVENT,
      {
        clubId: scope.clubId,
        memberId: member.id,
        name: member.name,
        teamIds: member.teamIds ?? [],
      } satisfies MemberCreatedEvent,
    );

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

  exportCsv(clubId: string): Promise<string> {
    return this.membersImportService.exportCsv(clubId);
  }

  importRows(clubId: string, rows: ImportMemberRowDto[]) {
    return this.membersImportService.importRows(clubId, rows);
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

    this.eventEmitter.emit(
      MEMBER_SELF_REGISTERED_EVENT,
      {
        clubId: scope.clubId,
        memberId: member.id,
        name: member.name,
      } satisfies MemberSelfRegisteredEvent,
    );

    return member;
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
