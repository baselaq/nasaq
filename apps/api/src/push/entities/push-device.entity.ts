import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

export type PushPlatform = "ios" | "android" | "unknown";

@Entity("push_devices")
export class PushDeviceEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "club_id", type: "uuid" })
  clubId!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  @Column({ name: "device_token", type: "text" })
  deviceToken!: string;

  @Column({ type: "text", default: "unknown" })
  platform!: PushPlatform;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
