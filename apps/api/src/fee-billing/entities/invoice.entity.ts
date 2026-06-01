import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

export type InvoiceStatus =
  | "unpaid"
  | "pending_confirmation"
  | "paid"
  | "overdue";

@Entity("invoices")
export class InvoiceEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "member_id", type: "uuid" })
  memberId!: string;

  @Column({ name: "fee_type_id", type: "uuid" })
  feeTypeId!: string;

  @Column({ name: "amount_jod", type: "numeric", precision: 12, scale: 2 })
  amountJod!: string;

  @Column({ type: "text", default: "unpaid" })
  status!: InvoiceStatus;

  @Column({ name: "due_date", type: "date" })
  dueDate!: string;

  @Column({ name: "reference_code", type: "text", unique: true })
  referenceCode!: string;

  @Column({ name: "marked_paid_at", type: "timestamptz", nullable: true })
  markedPaidAt!: Date | null;

  @Column({ name: "confirmed_at", type: "timestamptz", nullable: true })
  confirmedAt!: Date | null;
}
