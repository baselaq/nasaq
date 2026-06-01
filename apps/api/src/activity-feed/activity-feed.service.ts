import { Inject, Injectable } from "@nestjs/common";
import { TenantScopeService } from "../clubs/tenant-scope.service.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import { ActivityEventEntity } from "./entities/activity-event.entity.js";

@Injectable()
export class ActivityFeedService {
  constructor(
    @Inject(TenantScopeService)
    private readonly tenantScopeService: TenantScopeService,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async record(
    clubId: string,
    type: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      ActivityEventEntity,
    );
    await repo.save({
      clubId: scope.clubId,
      type,
      payload,
    });
  }

  async list(clubId: string, limit = 20): Promise<ActivityEventEntity[]> {
    const scope = await this.tenantScopeService.resolve(clubId);
    const repo = await this.tenantConnections.getRepository(
      scope.databaseName,
      ActivityEventEntity,
    );
    return repo.find({
      where: { clubId: scope.clubId },
      order: { createdAt: "DESC" },
      take: Math.min(Math.max(limit, 1), 100),
    });
  }
}
