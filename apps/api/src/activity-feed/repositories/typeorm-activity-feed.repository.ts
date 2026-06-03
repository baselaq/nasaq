import { Inject, Injectable } from "@nestjs/common";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { ActivityEventEntity } from "../entities/activity-event.entity.js";
import type {
  ActivityFeedRepository,
  SaveActivityEventInput,
} from "./activity-feed.repository.interface.js";

@Injectable()
export class TypeOrmActivityFeedRepository implements ActivityFeedRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async save(
    databaseName: string,
    input: SaveActivityEventInput,
  ): Promise<ActivityEventEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      ActivityEventEntity,
    );
    return repo.save(input);
  }

  async listByClubId(
    databaseName: string,
    clubId: string,
    take: number,
  ): Promise<ActivityEventEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      ActivityEventEntity,
    );
    return repo.find({
      where: { clubId },
      order: { createdAt: "DESC" },
      take,
    });
  }
}
