import type { MigrationInterface, QueryRunner } from "typeorm";

export class WaitlistAndUpgradeRequests1748610000007
  implements MigrationInterface
{
  name = "WaitlistAndUpgradeRequests1748610000007";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS waitlist_entries (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        phone text NOT NULL,
        club_name text NOT NULL,
        status text NOT NULL DEFAULT 'pending',
        invite_token text,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT waitlist_entries_status_check
          CHECK (status IN ('pending', 'approved', 'rejected'))
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_waitlist_entries_status
      ON waitlist_entries (status)
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS upgrade_requests (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
        status text NOT NULL DEFAULT 'pending',
        requested_at timestamptz NOT NULL DEFAULT now(),
        resolved_at timestamptz,
        reject_reason text,
        CONSTRAINT upgrade_requests_status_check
          CHECK (status IN ('pending', 'approved', 'rejected'))
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_upgrade_requests_status
      ON upgrade_requests (status)
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_upgrade_requests_pending_club
      ON upgrade_requests (club_id)
      WHERE status = 'pending'
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS upgrade_requests`);
    await queryRunner.query(`DROP TABLE IF EXISTS waitlist_entries`);
  }
}
