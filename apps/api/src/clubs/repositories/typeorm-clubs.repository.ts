import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { MemberEntity } from "../../members/entities/member.entity.js";
import { TeamEntity } from "../../teams/entities/team.entity.js";
import { ClubEntity } from "../entities/club.entity.js";
import type { ClubStatus } from "../types/club-status.js";
import type {
  ClubPickerResult,
  ClubSummary,
  ClubsRepository,
} from "./clubs.repository.interface.js";

@Injectable()
export class TypeOrmClubsRepository implements ClubsRepository {
  constructor(
    @InjectRepository(ClubEntity)
    private readonly repository: Repository<ClubEntity>,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  findById(id: string): Promise<ClubEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  findBySlug(slug: string): Promise<ClubEntity | null> {
    return this.repository.findOne({ where: { slug } });
  }

  findByNameInsensitive(name: string): Promise<ClubEntity | null> {
    return this.repository
      .createQueryBuilder("club")
      .where("LOWER(club.name) = LOWER(:name)", { name })
      .getOne();
  }

  findByInviteCode(code: string): Promise<ClubEntity | null> {
    return this.repository
      .createQueryBuilder("club")
      .where("UPPER(club.invite_code) = UPPER(:code)", { code })
      .getOne();
  }

  slugExists(slug: string): Promise<boolean> {
    return this.repository.exists({ where: { slug } });
  }

  async findAllSummaries(
    search?: string,
    statuses?: ClubStatus[],
  ): Promise<ClubSummary[]> {
    const qb = this.repository
      .createQueryBuilder("club")
      .orderBy("club.name", "ASC");

    if (search?.trim()) {
      qb.andWhere(
        "(LOWER(club.name) LIKE LOWER(:search) OR LOWER(club.slug) LIKE LOWER(:search))",
        { search: `%${search.trim()}%` },
      );
    }

    if (statuses && statuses.length > 0) {
      qb.andWhere("club.status IN (:...statuses)", { statuses });
    }

    const clubs = await qb.getMany();
    const summaries: ClubSummary[] = [];

    for (const club of clubs) {
      const counts = await this.countTenantResources(club);
      summaries.push({
        id: club.id,
        name: club.name,
        slug: club.slug,
        status: club.status,
        plan: club.plan,
        memberCount: counts.memberCount,
        teamCount: counts.teamCount,
        createdAt: club.createdAt.toISOString(),
      });
    }

    return summaries;
  }

  async searchPicker(query: string): Promise<ClubPickerResult[]> {
    const qb = this.repository
      .createQueryBuilder("club")
      .select(["club.slug", "club.name", "club.city", "club.logoUrl"])
      .where("club.status = :status", { status: "active" })
      .andWhere("club.listed_in_picker = true")
      .orderBy("club.name", "ASC")
      .limit(20);

    if (query.trim()) {
      qb.andWhere("LOWER(club.name) LIKE LOWER(:search)", {
        search: `%${query.trim()}%`,
      });
    }

    const rows = await qb.getMany();
    return rows.map((club) => ({
      slug: club.slug,
      name: club.name,
      city: club.city ?? null,
      logoUrl: club.logoUrl ?? null,
    }));
  }

  save(
    club: Partial<ClubEntity> & { name: string; slug: string },
  ): Promise<ClubEntity> {
    return this.repository.save(club);
  }

  async updateClub(
    id: string,
    patch: Partial<ClubEntity>,
  ): Promise<ClubEntity | null> {
    const club = await this.findById(id);
    if (!club) {
      return null;
    }

    Object.assign(club, patch);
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

  private async countTenantResources(
    club: ClubEntity,
  ): Promise<{ memberCount: number; teamCount: number }> {
    if (!club.databaseName) {
      return { memberCount: 0, teamCount: 0 };
    }

    try {
      const teams = await this.tenantConnections.getRepository(
        club.databaseName,
        TeamEntity,
      );
      const members = await this.tenantConnections.getRepository(
        club.databaseName,
        MemberEntity,
      );

      const [teamCount, memberCount] = await Promise.all([
        teams.count({ where: { clubId: club.id } }),
        members.count({ where: { clubId: club.id } }),
      ]);

      return { memberCount, teamCount };
    } catch {
      return { memberCount: 0, teamCount: 0 };
    }
  }
}
