import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ClubEntity } from "../../clubs/entities/club.entity.js";

@Entity("teams")
export class TeamEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @ManyToOne(() => ClubEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "club_id" })
  club!: ClubEntity;

  @Column({ type: "text" })
  name!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
