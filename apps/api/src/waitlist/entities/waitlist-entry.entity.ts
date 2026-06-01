import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

export type WaitlistStatus = "pending" | "approved" | "rejected";

@Entity("waitlist_entries")
export class WaitlistEntryEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "text" })
  phone!: string;

  @Column({ name: "club_name", type: "text" })
  clubName!: string;

  @Column({ type: "text", default: "pending" })
  status!: WaitlistStatus;

  @Column({ name: "invite_token", type: "text", nullable: true })
  inviteToken?: string | null;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
