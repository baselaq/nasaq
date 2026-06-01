import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("fee_types")
export class FeeTypeEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ type: "text" })
  name!: string;

  @Column({ name: "default_amount_jod", type: "numeric", precision: 12, scale: 2 })
  defaultAmountJod!: string;
}
