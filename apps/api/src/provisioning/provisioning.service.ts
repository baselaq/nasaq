import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import type { AppConfig } from "../config/app.config.js";
import type { ProvisioningConfig } from "../config/provisioning.config.js";
import { Repository } from "typeorm";
import {
  ClubEntity,
  tenantDatabaseName,
} from "../clubs/entities/club.entity.js";
import type { ClubStatus } from "../clubs/types/club-status.js";
import { TenantConnectionService } from "../database/tenant-connection.service.js";
import { ProvisioningJobEntity } from "./entities/provisioning-job.entity.js";

const STALE_RUNNING_JOB_MS = 2 * 60 * 1000;
const POLL_INTERVAL_MS = 5_000;

@Injectable()
export class ProvisioningService implements OnModuleInit, OnModuleDestroy {
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private draining = false;

  constructor(
    @InjectRepository(ClubEntity)
    private readonly clubsRepository: Repository<ClubEntity>,
    @InjectRepository(ProvisioningJobEntity)
    private readonly jobsRepository: Repository<ProvisioningJobEntity>,
    @Inject(TenantConnectionService)
    private readonly tenantConnections: TenantConnectionService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (!this.shouldProcessInApi()) {
      return;
    }

    await this.reclaimStaleRunningJobs();
    await this.drainQueue();

    this.pollTimer = setInterval(() => {
      void this.drainQueue();
    }, POLL_INTERVAL_MS);
  }

  onModuleDestroy(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  async enqueueProvisionDatabase(clubId: string): Promise<ProvisioningJobEntity> {
    const job = await this.jobsRepository.save({
      clubId,
      jobType: "provision_database",
      status: "queued",
      attempts: 0,
      maxAttempts: 3,
    });

    const app = this.configService.get<AppConfig>("app", { infer: true });

    if (app?.isTest) {
      await this.processNextJobs(1);
    } else if (this.shouldProcessInApi()) {
      void this.drainQueue();
    }

    return job;
  }

  async retryProvisioning(clubId: string): Promise<ProvisioningJobEntity> {
    const club = await this.clubsRepository.findOne({ where: { id: clubId } });
    if (!club) {
      throw new NotFoundException({
        code: "club_not_found",
        message: "Club not found",
      });
    }

    const latestJob = await this.jobsRepository.findOne({
      where: { clubId },
      order: { createdAt: "DESC" },
    });

    const jobStillActive =
      latestJob?.status === "queued" || latestJob?.status === "running";

    if (
      club.status !== "provisioning_failed" &&
      club.status !== "draft" &&
      !(club.status === "provisioning" && !jobStillActive)
    ) {
      throw new BadRequestException({
        code: "invalid_club_status",
        message: "Club is not eligible for provisioning retry",
      });
    }

    await this.clubsRepository.update(clubId, {
      status: "provisioning",
      provisioningError: null,
    });

    return this.enqueueProvisionDatabase(clubId);
  }

  async processNextJobs(limit = 5): Promise<number> {
    await this.reclaimStaleRunningJobs();

    let processed = 0;

    for (let index = 0; index < limit; index += 1) {
      const job = await this.claimNextJob();
      if (!job) {
        break;
      }

      await this.runJob(job);
      processed += 1;
    }

    return processed;
  }

  private async claimNextJob(): Promise<ProvisioningJobEntity | null> {
    return this.jobsRepository.manager.transaction(async (manager) => {
      const rows: Array<{ id: string }> = await manager.query(
        `
        SELECT id
        FROM provisioning_jobs
        WHERE status = 'queued'
        ORDER BY created_at ASC
        FOR UPDATE SKIP LOCKED
        LIMIT 1
      `,
      );

      const id = rows[0]?.id;
      if (!id) {
        return null;
      }

      await manager.increment(ProvisioningJobEntity, { id }, "attempts", 1);
      await manager.update(ProvisioningJobEntity, { id }, { status: "running" });

      return manager.findOneBy(ProvisioningJobEntity, { id });
    });
  }

  private async runJob(job: ProvisioningJobEntity): Promise<void> {
    try {
      if (job.jobType === "provision_database") {
        await this.provisionDatabase(job.clubId);
      } else {
        throw new Error(`Unsupported job type: ${job.jobType}`);
      }

      await this.jobsRepository.update(job.id, {
        status: "succeeded",
        errorMessage: null,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Provisioning failed";

      const attemptsExceeded = job.attempts >= job.maxAttempts;
      await this.jobsRepository.update(job.id, {
        status: attemptsExceeded ? "failed" : "queued",
        errorMessage: message,
      });

      await this.clubsRepository.update(job.clubId, {
        status: attemptsExceeded ? "provisioning_failed" : "provisioning",
        provisioningError: message,
      });
    }
  }

  private async provisionDatabase(clubId: string): Promise<void> {
    const club = await this.clubsRepository.findOne({ where: { id: clubId } });
    if (!club) {
      throw new NotFoundException("Club not found");
    }

    const databaseName = tenantDatabaseName(clubId);

    await this.clubsRepository.update(clubId, {
      status: "provisioning" satisfies ClubStatus,
      databaseName,
      provisioningError: null,
    });

    await this.tenantConnections.createTenantDatabase(databaseName);

    await this.clubsRepository.update(clubId, {
      status: "pending_super_admin",
      tenantSchemaVersion: 1,
      provisioningError: null,
    });
  }

  private async drainQueue(): Promise<void> {
    if (this.draining) {
      return;
    }

    this.draining = true;

    try {
      await this.processNextJobs(10);
    } finally {
      this.draining = false;
    }
  }

  private async reclaimStaleRunningJobs(): Promise<void> {
    const cutoff = new Date(Date.now() - STALE_RUNNING_JOB_MS);

    await this.jobsRepository
      .createQueryBuilder()
      .update(ProvisioningJobEntity)
      .set({ status: "queued" })
      .where("status = :status", { status: "running" })
      .andWhere("updated_at < :cutoff", { cutoff })
      .execute();
  }

  private shouldProcessInApi(): boolean {
    const app = this.configService.get<AppConfig>("app", { infer: true });
    const provisioning = this.configService.get<ProvisioningConfig>(
      "provisioning",
      { infer: true },
    );

    return !app?.isTest && (provisioning?.processInApi ?? true);
  }
}
