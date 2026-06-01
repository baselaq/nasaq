import { Inject, Injectable } from "@nestjs/common";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { TeamEntity } from "../entities/team.entity.js";
import type { TeamsRepository } from "./teams.repository.interface.js";

@Injectable()
export class TypeOrmTeamsRepository implements TeamsRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async countByClubId(databaseName: string, clubId: string): Promise<number> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );
    return repository.count({ where: { clubId } });
  }

  async findByClubId(databaseName: string, clubId: string): Promise<TeamEntity[]> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );
    return repository.find({
      where: { clubId },
      order: { name: "ASC" },
    });
  }

  async findByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<TeamEntity | null> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );
    return repository.findOne({ where: { id, clubId } });
  }

  async save(
    databaseName: string,
    team: { clubId: string; name: string },
  ): Promise<TeamEntity> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );
    return repository.save(team);
  }

  async updateName(
    databaseName: string,
    id: string,
    clubId: string,
    name: string,
  ): Promise<TeamEntity | null> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );
    const team = await repository.findOne({ where: { id, clubId } });
    if (!team) {
      return null;
    }

    team.name = name;
    return repository.save(team);
  }

  async deleteByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<boolean> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      TeamEntity,
    );
    const result = await repository.delete({ id, clubId });
    return (result.affected ?? 0) > 0;
  }
}
