import { Inject, Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AppConfig } from "../config/app.config.js";
import { DataSource, type EntityTarget, type ObjectLiteral, type Repository } from "typeorm";
import type { DatabaseConfig } from "../config/database.config.js";
import { ActivityEventEntity } from "../activity-feed/entities/activity-event.entity.js";
import { AnnouncementEntity } from "../announcements/entities/announcement.entity.js";
import { AttendanceRecordEntity } from "../attendance/entities/attendance-record.entity.js";
import { EventSeriesEntity } from "../events/entities/event-series.entity.js";
import { EventEntity } from "../events/entities/event.entity.js";
import { RsvpEntity } from "../events/entities/rsvp.entity.js";
import { FeeTypeEntity } from "../fee-billing/entities/fee-type.entity.js";
import { InvoiceEntity } from "../fee-billing/entities/invoice.entity.js";
import { MemberRegistrationTokenEntity } from "../members/entities/member-registration-token.entity.js";
import { MemberEntity } from "../members/entities/member.entity.js";
import { TeamEntity } from "../teams/entities/team.entity.js";
import { TenantFeatures1748610000001 } from "./tenant-migrations/1748610000001-tenant-features.js";
import { TenantInit1748610000000 } from "./tenant-migrations/1748610000000-tenant-init.js";

const TENANT_ENTITIES = [
  TeamEntity,
  MemberEntity,
  EventEntity,
  EventSeriesEntity,
  RsvpEntity,
  FeeTypeEntity,
  InvoiceEntity,
  AnnouncementEntity,
  AttendanceRecordEntity,
  ActivityEventEntity,
  MemberRegistrationTokenEntity,
];
const TENANT_MIGRATIONS = [TenantInit1748610000000, TenantFeatures1748610000001];
const POOL_TTL_MS = 15 * 60 * 1000;
const MAX_POOLS = 50;

type CachedPool = {
  dataSource: DataSource;
  lastUsedAt: number;
};

@Injectable()
export class TenantConnectionService implements OnModuleDestroy {
  private readonly pools = new Map<string, CachedPool>();
  private readonly initializing = new Map<string, Promise<DataSource>>();

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  async getRepository<T extends ObjectLiteral>(
    databaseName: string,
    entity: EntityTarget<T>,
  ): Promise<Repository<T>> {
    const dataSource = await this.getDataSource(databaseName);
    return dataSource.getRepository(entity);
  }

  async getDataSource(databaseName: string): Promise<DataSource> {
    this.evictIdlePools();

    const cached = this.pools.get(databaseName);
    if (cached) {
      cached.lastUsedAt = Date.now();
      return cached.dataSource;
    }

    const inflight = this.initializing.get(databaseName);
    if (inflight) {
      return inflight;
    }

    const initialization = this.createDataSource(databaseName);
    this.initializing.set(databaseName, initialization);

    try {
      const dataSource = await initialization;
      this.pools.set(databaseName, {
        dataSource,
        lastUsedAt: Date.now(),
      });
      return dataSource;
    } finally {
      this.initializing.delete(databaseName);
    }
  }

  private async createDataSource(databaseName: string): Promise<DataSource> {
    if (this.pools.size >= MAX_POOLS) {
      this.evictOldestPool();
    }

    const database = this.configService.get<DatabaseConfig>("database", {
      infer: true,
    });

    const dataSource = new DataSource({
      type: "postgres",
      host: database?.host,
      port: database?.port,
      username: database?.username,
      password: database?.password,
      database: databaseName,
      entities: TENANT_ENTITIES,
      synchronize: false,
      migrations: TENANT_MIGRATIONS,
      migrationsRun: true,
    });

    await dataSource.initialize();
    return dataSource;
  }

  async createTenantDatabase(databaseName: string): Promise<void> {
    const app = this.configService.get<AppConfig>("app", { infer: true });

    if (app?.isTest) {
      await this.ensureTestTenantDatabase(databaseName);
      await this.getDataSource(databaseName);
      return;
    }

    const database = this.configService.get<DatabaseConfig>("database", {
      infer: true,
    });

    const admin = new DataSource({
      type: "postgres",
      host: database?.host,
      port: database?.port,
      username: database?.username,
      password: database?.password,
      database: "postgres",
    });

    await admin.initialize();

    try {
      const existing = await admin.query(
        `
        SELECT 1
        FROM pg_database
        WHERE datname = $1
      `,
        [databaseName],
      );

      if (existing.length === 0) {
        await admin.query(`CREATE DATABASE "${databaseName}"`);
      }
    } finally {
      await admin.destroy();
    }

    await this.runTenantMigrations(databaseName);
  }

  async runTenantMigrations(databaseName: string): Promise<void> {
    const dataSource = await this.getDataSource(databaseName);
    await dataSource.runMigrations();
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all(
      [...this.pools.values()].map(async (entry) => {
        if (entry.dataSource.isInitialized) {
          await entry.dataSource.destroy();
        }
      }),
    );
    this.pools.clear();
  }

  private async ensureTestTenantDatabase(databaseName: string): Promise<void> {
    const database = this.configService.get<DatabaseConfig>("database", {
      infer: true,
    });

    const admin = new DataSource({
      type: "postgres",
      host: database?.host,
      port: database?.port,
      username: database?.username,
      password: database?.password,
      database: "postgres",
    });

    await admin.initialize();

    try {
      const existing = await admin.query(
        `
        SELECT 1
        FROM pg_database
        WHERE datname = $1
      `,
        [databaseName],
      );

      if (existing.length === 0) {
        await admin.query(`CREATE DATABASE "${databaseName}"`);
      }
    } finally {
      await admin.destroy();
    }
  }

  private evictIdlePools(): void {
    const now = Date.now();

    for (const [key, entry] of this.pools.entries()) {
      if (now - entry.lastUsedAt > POOL_TTL_MS) {
        void entry.dataSource.destroy();
        this.pools.delete(key);
      }
    }
  }

  private evictOldestPool(): void {
    const oldest = [...this.pools.entries()].sort(
      (left, right) => left[1].lastUsedAt - right[1].lastUsedAt,
    )[0];

    if (!oldest) {
      return;
    }

    void oldest[1].dataSource.destroy();
    this.pools.delete(oldest[0]);
  }
}

export const TENANT_ENTITIES_EXPORT = TENANT_ENTITIES;
