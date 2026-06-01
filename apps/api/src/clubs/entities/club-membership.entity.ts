import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { ClubEntity } from "../../clubs/entities/club.entity.js";
import { UserEntity } from "../../users/entities/user.entity.js";

export type MembershipRole = "admin" | "coach";
export type MembershipStatus = "active" | "inactive";

@Entity("club_memberships")
@Unique("club_memberships_user_club_unique", ["userId", "clubId"])
export class ClubMembershipEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ type: "text" })
  role!: MembershipRole;

  @Column({ name: "is_super_admin", type: "boolean", default: false })
  isSuperAdmin!: boolean;

  @Column({ type: "text", default: "active" })
  status!: MembershipStatus;

  @ManyToOne(() => UserEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: UserEntity;

  @ManyToOne(() => ClubEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "club_id" })
  club!: ClubEntity;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
