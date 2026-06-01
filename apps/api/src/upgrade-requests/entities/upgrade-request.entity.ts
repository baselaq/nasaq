import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ClubEntity } from "../../clubs/entities/club.entity.js";

export type UpgradeRequestStatus = "pending" | "approved" | "rejected";

@Entity("upgrade_requests")
export class UpgradeRequestEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @ManyToOne(() => ClubEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "club_id" })
  club?: ClubEntity;

  @Column({ type: "text", default: "pending" })
  status!: UpgradeRequestStatus;

  @CreateDateColumn({ name: "requested_at" })
  requestedAt!: Date;

  @Column({ name: "resolved_at", type: "timestamptz", nullable: true })
  resolvedAt?: Date | null;

  @Column({ name: "reject_reason", type: "text", nullable: true })
  rejectReason?: string | null;
}
