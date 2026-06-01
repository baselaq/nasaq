import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

export type ReminderType = "t_minus_7" | "due" | "t_plus_3";

@Entity("sms_log")
export class SmsLogEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "invoice_id", type: "uuid" })
  invoiceId!: string;

  @Column({ name: "reminder_type", type: "text" })
  reminderType!: ReminderType;

  @CreateDateColumn({ name: "sent_at" })
  sentAt!: Date;
}
