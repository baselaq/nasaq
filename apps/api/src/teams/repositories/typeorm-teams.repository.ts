import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TeamEntity } from "../entities/team.entity.js";
import type { TeamsRepository } from "./teams.repository.interface.js";

@Injectable()
export class TypeOrmTeamsRepository implements TeamsRepository {
  constructor(
    @InjectRepository(TeamEntity)
    private readonly repository: Repository<TeamEntity>,
  ) {}

  countByClubId(clubId: string): Promise<number> {
    return this.repository.count({ where: { clubId } });
  }

  findByClubId(clubId: string): Promise<TeamEntity[]> {
    return this.repository.find({
      where: { clubId },
      order: { name: "ASC" },
    });
  }

  findByIdAndClubId(id: string, clubId: string): Promise<TeamEntity | null> {
    return this.repository.findOne({ where: { id, clubId } });
  }

  save(team: { clubId: string; name: string }): Promise<TeamEntity> {
    return this.repository.save(team);
  }

  async updateName(
    id: string,
    clubId: string,
    name: string,
  ): Promise<TeamEntity | null> {
    const team = await this.findByIdAndClubId(id, clubId);
    if (!team) {
      return null;
    }

    team.name = name;
    return this.repository.save(team);
  }

  async deleteByIdAndClubId(id: string, clubId: string): Promise<boolean> {
    const result = await this.repository.delete({ id, clubId });
    return (result.affected ?? 0) > 0;
  }
}
