import { Inject, Injectable } from "@nestjs/common";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { AttendanceRecordEntity } from "../entities/attendance-record.entity.js";
import type {
  AttendanceRepository,
  SaveAttendanceInput,
} from "./attendance.repository.interface.js";

@Injectable()
export class TypeOrmAttendanceRepository implements AttendanceRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async findByEventId(
    databaseName: string,
    eventId: string,
  ): Promise<AttendanceRecordEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      AttendanceRecordEntity,
    );
    return repo.find({ where: { eventId } });
  }

  async save(
    databaseName: string,
    input: SaveAttendanceInput,
  ): Promise<AttendanceRecordEntity> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      AttendanceRecordEntity,
    );
    return repo.save(input);
  }

  async findByMemberId(
    databaseName: string,
    memberId: string,
  ): Promise<AttendanceRecordEntity[]> {
    const repo = await this.tenantConnections.getRepository(
      databaseName,
      AttendanceRecordEntity,
    );
    return repo.find({
      where: { memberId },
      order: { clientTimestamp: "DESC" },
    });
  }
}
