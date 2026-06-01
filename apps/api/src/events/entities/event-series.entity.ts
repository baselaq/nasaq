import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import type { EventType } from "./event.entity.js";

@Entity("event_series")
export class EventSeriesEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "team_id", type: "uuid", nullable: true })
  teamId!: string | null;

  @Column({ type: "text" })
  type!: EventType;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text", nullable: true })
  location!: string | null;

  @Column({ name: "maps_url", type: "text", nullable: true })
  mapsUrl!: string | null;

  @Column({ type: "text" })
  rrule!: string;

  @Column({ name: "series_start", type: "timestamptz" })
  seriesStart!: Date;

  @Column({ name: "series_end", type: "timestamptz" })
  seriesEnd!: Date;
}
