import { Inject, Injectable } from "@nestjs/common";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { AnnouncementEntity } from "../entities/announcement.entity.js";
import type {
  AnnouncementsRepository,
  SaveAnnouncementInput,
} from "./announcements.repository.interface.js";

@Injectable()
export class TypeOrmAnnouncementsRepository implements AnnouncementsRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async save(
    databaseName: string,
    input: SaveAnnouncementInput,
  ): Promise<AnnouncementEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      AnnouncementEntity,
    );
    return repo.save(input);
  }

  async listByClubId(
    databaseName: string,
    clubId: string,
  ): Promise<AnnouncementEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      AnnouncementEntity,
    );
    return repo.find({
      where: { clubId },
      order: { createdAt: "DESC" },
    });
  }
}
