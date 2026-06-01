import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

export type EventType = "training" | "match" | "club_event";

@Entity("events")
export class EventEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "team_id", type: "uuid", nullable: true })
  teamId!: string | null;

  @Column({ name: "series_id", type: "uuid", nullable: true })
  seriesId!: string | null;

  @Column({ type: "text" })
  type!: EventType;

  @Column({ type: "text" })
  title!: string;

  @Column({ name: "start_at", type: "timestamptz" })
  startAt!: Date;

  @Column({ name: "end_at", type: "timestamptz" })
  endAt!: Date;

  @Column({ type: "text", nullable: true })
  location!: string | null;

  @Column({ name: "maps_url", type: "text", nullable: true })
  mapsUrl!: string | null;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
