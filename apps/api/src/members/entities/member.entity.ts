import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ClubEntity } from "../../clubs/entities/club.entity.js";
import { TeamEntity } from "../../teams/entities/team.entity.js";

export type MemberStatus = "active" | "inactive" | "pending";

@Entity("members")
export class MemberEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @ManyToOne(() => ClubEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "club_id" })
  club!: ClubEntity;

  @Column({ type: "text" })
  name!: string;

  @Column({ type: "date" })
  dob!: string;

  @Column({ name: "contact_phone", type: "text" })
  contactPhone!: string;

  @Column({ name: "guardian_phone", type: "text", nullable: true })
  guardianPhone!: string | null;

  @Column({ type: "text" })
  sport!: string;

  @Column({ type: "text", default: "active" })
  status!: MemberStatus;

  @ManyToMany(() => TeamEntity, { cascade: false })
  @JoinTable({
    name: "member_teams",
    joinColumn: { name: "member_id", referencedColumnName: "id" },
    inverseJoinColumn: { name: "team_id", referencedColumnName: "id" },
  })
  teams!: TeamEntity[];

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
