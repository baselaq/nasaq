import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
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
    @InjectRepository(MemberEntity)
    private readonly repository: Repository<MemberEntity>,
    @InjectRepository(TeamEntity)
    private readonly teamsRepository: Repository<TeamEntity>,
  ) {}

  countByClubId(clubId: string): Promise<number> {
    return this.repository.count({ where: { clubId } });
  }

  findByClubId(
    clubId: string,
    filters: ListMembersFilters,
  ): Promise<MemberEntity[]> {
    const qb = this.repository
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

  findByIdAndClubId(id: string, clubId: string): Promise<MemberEntity | null> {
    return this.repository.findOne({
      where: { id, clubId },
      relations: { teams: true },
    });
  }

  async save(input: SaveMemberInput): Promise<MemberEntity> {
    const teams = await this.loadTeams(input.clubId, input.teamIds);
    const member = this.repository.create({
      clubId: input.clubId,
      name: input.name,
      dob: input.dob,
      contactPhone: input.contactPhone,
      guardianPhone: input.guardianPhone,
      sport: input.sport,
      status: input.status,
      teams,
    });

    return this.repository.save(member);
  }

  async update(
    id: string,
    clubId: string,
    input: UpdateMemberInput,
  ): Promise<MemberEntity | null> {
    const member = await this.findByIdAndClubId(id, clubId);
    if (!member) {
      return null;
    }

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
      member.teams = await this.loadTeams(clubId, input.teamIds);
    }

    return this.repository.save(member);
  }

  private async loadTeams(
    clubId: string,
    teamIds: string[],
  ): Promise<TeamEntity[]> {
    if (teamIds.length === 0) {
      return [];
    }

    return this.teamsRepository.find({
      where: { id: In(teamIds), clubId },
    });
  }
}
