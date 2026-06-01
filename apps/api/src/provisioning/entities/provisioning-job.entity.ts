import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import type { ProvisioningJobType } from "./provisioning-job.types.js";

export type ProvisioningJobStatus =
  | "queued"
  | "running"
  | "succeeded"
  | "failed";

@Entity("provisioning_jobs")
export class ProvisioningJobEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "job_type", type: "text" })
  jobType!: ProvisioningJobType;

  @Column({ type: "text", default: "queued" })
  status!: ProvisioningJobStatus;

  @Column({ type: "int", default: 0 })
  attempts!: number;

  @Column({ name: "max_attempts", type: "int", default: 3 })
  maxAttempts!: number;

  @Column({ name: "error_message", type: "text", nullable: true })
  errorMessage?: string | null;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
