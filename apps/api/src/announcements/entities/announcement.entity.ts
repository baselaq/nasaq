import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

export type AnnouncementAudienceType = "club" | "team" | "members";

@Entity("announcements")
export class AnnouncementEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "author_user_id", type: "uuid" })
  authorUserId!: string;

  @Column({ name: "audience_type", type: "text" })
  audienceType!: AnnouncementAudienceType;

  @Column({ name: "audience_ref", type: "text", default: "" })
  audienceRef!: string;

  @Column({ type: "text" })
  body!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
