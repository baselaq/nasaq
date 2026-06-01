import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import type { ClubStatus } from "../types/club-status.js";

export type ClubPlan = "free" | "standard";

@Entity("clubs")
export class ClubEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "text", unique: true })
  slug!: string;

  @Column({ type: "text", default: "draft" })
  status!: ClubStatus;

  @Column({ name: "database_name", type: "text", nullable: true })
  databaseName?: string | null;

  @Column({ type: "text", default: "free" })
  plan!: ClubPlan;

  @Column({ name: "primary_sport", type: "text", nullable: true })
  primarySport?: string | null;

  @Column({ type: "text", nullable: true })
  city?: string | null;

  @Column({ name: "cliq_alias", type: "text", nullable: true })
  cliqAlias?: string | null;

  @Column({ name: "logo_url", type: "text", nullable: true })
  logoUrl?: string | null;

  @Column({ name: "listed_in_picker", type: "boolean", default: true })
  listedInPicker!: boolean;

  @Column({ name: "invite_code", type: "text", nullable: true, unique: true })
  inviteCode?: string | null;

  @Column({ name: "tenant_schema_version", type: "int", default: 0 })
  tenantSchemaVersion!: number;

  @Column({ name: "provisioning_error", type: "text", nullable: true })
  provisioningError?: string | null;

  @Column({ type: "json", default: {} })
  settings!: Record<string, unknown>;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}

export function tenantDatabaseName(clubId: string): string {
  return `nasaq_${clubId.replace(/-/g, "")}`;
}
