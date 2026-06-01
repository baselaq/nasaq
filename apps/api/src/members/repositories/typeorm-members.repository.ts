import { Inject, Injectable } from "@nestjs/common";
import { In } from "typeorm";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { TeamEntity } from "../../teams/entities/team.entity.js";
import { MemberEntity } from "../entities/member.entity.js";
import type {
  ListMembersFilters,
  MembersRepository,
  SaveMemberInput,
  UpdateMemberInput,
} from "./members.repository.interface.js";

@Injectable()
export class TypeOrmMembersRepository implements MembersRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async countByClubId(databaseName: string, clubId: string): Promise<number> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      MemberEntity,
    );
    return repository.count({ where: { clubId } });
  }

  async findByClubId(
    databaseName: string,
    clubId: string,
    filters: ListMembersFilters,
  ): Promise<MemberEntity[]> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      MemberEntity,
    );
    const qb = repository
      .createQueryBuilder("member")
      .leftJoinAndSelect("member.teams", "team")
      .where("member.club_id = :clubId", { clubId });

    if (filters.search?.trim()) {
      qb.andWhere("LOWER(member.name) LIKE LOWER(:search)", {
        search: `%${filters.search.trim()}%`,
      });
    }

    if (filters.sport?.trim()) {
      qb.andWhere("member.sport = :sport", { sport: filters.sport.trim() });
    }

    if (filters.status) {
      qb.andWhere("member.status = :status", { status: filters.status });
    }

    if (filters.teamId) {
      qb.andWhere("team.id = :teamId", { teamId: filters.teamId });
    }

    return qb.orderBy("member.name", "ASC").getMany();
  }

  async findByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<MemberEntity | null> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      MemberEntity,
    );
    return repository.findOne({
      where: { id, clubId },
      relations: { teams: true },
    });
  }

  async save(databaseName: string, input: SaveMemberInput): Promise<MemberEntity> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      MemberEntity,
    );
    const teams = await this.loadTeams(databaseName, input.clubId, input.teamIds);
    const member = repository.create({
      clubId: input.clubId,
      name: input.name,
      dob: input.dob,
      contactPhone: input.contactPhone,
      guardianPhone: input.guardianPhone,
      sport: input.sport,
      status: input.status,
      teams,
    });

    return repository.save(member);
  }

  async update(
    databaseName: string,
    id: string,
    clubId: string,
    input: UpdateMemberInput,
  ): Promise<MemberEntity | null> {
    const member = await this.findByIdAndClubId(databaseName, id, clubId);
    if (!member) {
      return null;
    }

    const repository = await this.tenantConnections.getRepository(
      databaseName,
      MemberEntity,
    );

    if (input.name !== undefined) {
      member.name = input.name;
    }
    if (input.dob !== undefined) {
      member.dob = input.dob;
    }
    if (input.contactPhone !== undefined) {
      member.contactPhone = input.contactPhone;
    }
    if (input.guardianPhone !== undefined) {
      member.guardianPhone = input.guardianPhone;
    }
    if (input.sport !== undefined) {
      member.sport = input.sport;
    }
    if (input.status !== undefined) {
      member.status = input.status;
    }
    if (input.teamIds !== undefined) {
      member.teams = await this.loadTeams(databaseName, clubId, input.teamIds);
    }

    return repository.save(member);
  }

  private async loadTeams(
    databaseName: string,
    clubId: string,
    teamIds: string[],
  ): Promise<TeamEntity[]> {
    if (teamIds.length === 0) {
      return [];
    }

    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );

    return repository.find({
      where: { id: In(teamIds), clubId },
    });
  }
}
