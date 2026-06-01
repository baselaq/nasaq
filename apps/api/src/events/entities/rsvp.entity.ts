import { Column, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

export type RsvpStatus = "going" | "not_going" | "maybe" | "no_response";

@Entity("rsvps")
export class RsvpEntity {
  @PrimaryColumn({ name: "event_id", type: "uuid" })
  eventId!: string;

  @PrimaryColumn({ name: "member_id", type: "uuid" })
  memberId!: string;

  @Column({ type: "text", default: "no_response" })
  status!: RsvpStatus;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
