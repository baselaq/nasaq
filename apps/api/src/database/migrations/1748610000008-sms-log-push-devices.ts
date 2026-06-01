import type { MigrationInterface, QueryRunner } from "typeorm";

export class SmsLogPushDevices1748610000008 implements MigrationInterface {
  name = "SmsLogPushDevices1748610000008";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS sms_log (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        invoice_id uuid NOT NULL,
        reminder_type text NOT NULL,
        sent_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT sms_log_reminder_type_check CHECK (
          reminder_type IN ('t_minus_7', 'due', 't_plus_3')
        ),
        CONSTRAINT sms_log_invoice_reminder_unique UNIQUE (invoice_id, reminder_type)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_sms_log_club_id ON sms_log (club_id)
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS push_devices (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        user_id uuid NOT NULL,
        device_token text NOT NULL,
        platform text NOT NULL DEFAULT 'unknown',
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT push_devices_platform_check CHECK (
          platform IN ('ios', 'android', 'unknown')
        ),
        CONSTRAINT push_devices_user_token_unique UNIQUE (user_id, device_token)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_push_devices_club_user
      ON push_devices (club_id, user_id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS push_devices`);
    await queryRunner.query(`DROP TABLE IF EXISTS sms_log`);
  }
}
