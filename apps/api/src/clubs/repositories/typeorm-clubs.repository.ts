import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ClubEntity, type ClubPlan } from "../entities/club.entity.js";
import type { ClubSummary, ClubsRepository } from "./clubs.repository.interface.js";

@Injectable()
export class TypeOrmClubsRepository implements ClubsRepository {
  constructor(
    @InjectRepository(ClubEntity)
    private readonly repository: Repository<ClubEntity>,
  ) {}

  findById(id: string): Promise<ClubEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findAllSummaries(search?: string): Promise<ClubSummary[]> {
    const qb = this.repository
      .createQueryBuilder("club")
      .leftJoin("members", "member", "member.club_id = club.id")
      .leftJoin("teams", "team", "team.club_id = club.id")
      .select("club.id", "id")
      .addSelect("club.name", "name")
      .addSelect("club.plan", "plan")
      .addSelect("club.created_at", "createdAt")
      .addSelect("COUNT(DISTINCT member.id)", "memberCount")
      .addSelect("COUNT(DISTINCT team.id)", "teamCount")
      .groupBy("club.id")
      .orderBy("club.name", "ASC");

    if (search?.trim()) {
      qb.andWhere("LOWER(club.name) LIKE LOWER(:search)", {
        search: `%${search.trim()}%`,
      });
    }

    const rows = await qb.getRawMany<{
      id: string;
      name: string;
      plan: string;
      createdAt: Date;
      memberCount: string;
      teamCount: string;
    }>();

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      plan: row.plan,
      memberCount: Number(row.memberCount),
      teamCount: Number(row.teamCount),
      createdAt: new Date(row.createdAt).toISOString(),
    }));
  }

  save(
    club: Partial<ClubEntity> & { name: string; plan?: ClubPlan },
  ): Promise<ClubEntity> {
    return this.repository.save(club);
  }

  async updateSettings(
    id: string,
    settings: Record<string, unknown>,
  ): Promise<ClubEntity | null> {
    const club = await this.findById(id);
    if (!club) {
      return null;
    }

    club.settings = settings;
    return this.repository.save(club);
  }
}
