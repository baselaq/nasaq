import { Inject, Injectable } from "@nestjs/common";
import { Between, In, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { TenantConnectionService } from "../../database/tenant-connection.service.js";
import { EventSeriesEntity } from "../entities/event-series.entity.js";
import { EventEntity } from "../entities/event.entity.js";
import { RsvpEntity, type RsvpStatus } from "../entities/rsvp.entity.js";
import type {
  EventsRepository,
  ListEventsFilters,
  SaveEventInput,
  SaveEventSeriesInput,
} from "./events.repository.interface.js";

@Injectable()
export class TypeOrmEventsRepository implements EventsRepository {
  constructor(
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
  ) {}

  async findByClubId(
    databaseName: string,
    clubId: string,
    filters: ListEventsFilters,
  ): Promise<EventEntity[]> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );

    const where: Record<string, unknown> = { clubId };

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.teamIds?.length) {
      where.teamId = In(filters.teamIds);
    }

    if (filters.from && filters.to) {
      where.startAt = Between(filters.from, filters.to);
    } else if (filters.from) {
      where.startAt = MoreThanOrEqual(filters.from);
    } else if (filters.to) {
      where.startAt = LessThanOrEqual(filters.to);
    }

    return repository.find({
      where,
      order: { startAt: "ASC" },
    });
  }

  findByIdAndClubId(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<EventEntity | null> {
    return this.tenantConnections
      .getRepository(databaseName, EventEntity)
      .then((repository) => repository.findOne({ where: { id, clubId } }));
  }

  async save(databaseName: string, input: SaveEventInput): Promise<EventEntity> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );
    return repository.save(repository.create(input));
  }

  async saveMany(
    databaseName: string,
    inputs: SaveEventInput[],
  ): Promise<EventEntity[]> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );
    return repository.save(inputs.map((input) => repository.create(input)));
  }

  async update(
    databaseName: string,
    id: string,
    clubId: string,
    patch: Partial<SaveEventInput>,
  ): Promise<EventEntity | null> {
    const existing = await this.findByIdAndClubId(databaseName, id, clubId);
    if (!existing) {
      return null;
    }

    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );

    Object.assign(existing, patch);
    return repository.save(existing);
  }

  async delete(
    databaseName: string,
    id: string,
    clubId: string,
  ): Promise<boolean> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );
    const result = await repository.delete({ id, clubId });
    return (result.affected ?? 0) > 0;
  }

  async findBySeriesId(
    databaseName: string,
    seriesId: string,
    clubId: string,
    fromStartAt?: Date,
  ): Promise<EventEntity[]> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );

    const where: Record<string, unknown> = { seriesId, clubId };
    if (fromStartAt) {
      where.startAt = MoreThanOrEqual(fromStartAt);
    }

    return repository.find({
      where,
      order: { startAt: "ASC" },
    });
  }

  async deleteMany(
    databaseName: string,
    ids: string[],
    clubId: string,
  ): Promise<number> {
    if (ids.length === 0) {
      return 0;
    }

    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventEntity,
    );
    const result = await repository.delete({ id: In(ids), clubId });
    return result.affected ?? 0;
  }

  async saveSeries(
    databaseName: string,
    input: SaveEventSeriesInput,
  ): Promise<EventSeriesEntity> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      EventSeriesEntity,
    );
    return repository.save(repository.create(input));
  }

  async setRsvp(
    databaseName: string,
    eventId: string,
    memberId: string,
    status: RsvpStatus,
  ): Promise<RsvpEntity> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      RsvpEntity,
    );

    const existing = await repository.findOne({
      where: { eventId, memberId },
    });

    if (existing) {
      existing.status = status;
      return repository.save(existing);
    }

    return repository.save(
      repository.create({
        eventId,
        memberId,
        status,
      }),
    );
  }

  async getRsvpSummary(
    databaseName: string,
    eventId: string,
  ): Promise<Record<RsvpStatus, number>> {
    const repository = await this.tenantConnections.getRepository(
      databaseName,
      RsvpEntity,
    );

    const rows = await repository
      .createQueryBuilder("rsvp")
      .select("rsvp.status", "status")
      .addSelect("COUNT(*)", "count")
      .where("rsvp.event_id = :eventId", { eventId })
      .groupBy("rsvp.status")
      .getRawMany<{ status: RsvpStatus; count: string }>();

    const summary: Record<RsvpStatus, number> = {
      going: 0,
      not_going: 0,
      maybe: 0,
      no_response: 0,
    };

    for (const row of rows) {
      summary[row.status] = Number(row.count);
    }

    return summary;
  }

  findRsvp(
    databaseName: string,
    eventId: string,
    memberId: string,
  ): Promise<RsvpEntity | null> {
    return this.tenantConnections
      .getRepository(databaseName, RsvpEntity)
      .then((repository) => repository.findOne({ where: { eventId, memberId } }));
  }
}
