import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";

@Entity("coach_team_assignments")
@Unique("coach_team_assignments_user_team_unique", ["userId", "teamId"])
export class CoachTeamAssignmentEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  @Column({ name: "team_id", type: "uuid" })
  teamId!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
