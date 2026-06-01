import { Column, Entity, PrimaryColumn } from "typeorm";

export type AttendanceStatus = "present" | "absent" | "excused";

@Entity("attendance_records")
export class AttendanceRecordEntity {
  @PrimaryColumn({ name: "event_id", type: "uuid" })
  eventId!: string;

  @PrimaryColumn({ name: "member_id", type: "uuid" })
  memberId!: string;

  @Column({ type: "text" })
  status!: AttendanceStatus;

  @Column({ name: "marked_by_user_id", type: "uuid" })
  markedByUserId!: string;

  @Column({ name: "client_timestamp", type: "timestamptz" })
  clientTimestamp!: Date;
}
