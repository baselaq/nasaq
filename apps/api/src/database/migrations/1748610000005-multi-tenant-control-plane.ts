import type { MigrationInterface, QueryRunner } from "typeorm";

export class MultiTenantControlPlane1748610000005 implements MigrationInterface {
  name = "MultiTenantControlPlane1748610000005";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS ops_role text
    `);

    await queryRunner.query(`
      ALTER TABLE club_memberships
      ADD COLUMN IF NOT EXISTS is_super_admin boolean NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
      ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()
    `);

    await queryRunner.query(`
      ALTER TABLE clubs
      ADD COLUMN IF NOT EXISTS slug text,
      ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft',
      ADD COLUMN IF NOT EXISTS database_name text,
      ADD COLUMN IF NOT EXISTS primary_sport text,
      ADD COLUMN IF NOT EXISTS city text,
      ADD COLUMN IF NOT EXISTS cliq_alias text,
      ADD COLUMN IF NOT EXISTS logo_url text,
      ADD COLUMN IF NOT EXISTS listed_in_picker boolean NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS invite_code text,
      ADD COLUMN IF NOT EXISTS tenant_schema_version integer NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS provisioning_error text
    `);

    await queryRunner.query(`
      UPDATE clubs
      SET slug = LOWER(REGEXP_REPLACE(REGEXP_REPLACE(name, '[^a-zA-Z0-9]+', '-', 'g'), '(^-|-$)', '', 'g'))
      WHERE slug IS NULL
    `);

    await queryRunner.query(`
      UPDATE clubs
      SET status = 'active'
      WHERE status = 'draft'
    `);

    await queryRunner.query(`
      UPDATE club_memberships
      SET is_super_admin = true
      WHERE role = 'admin'
    `);

    await queryRunner.query(`
      ALTER TABLE clubs
      ALTER COLUMN slug SET NOT NULL
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS clubs_slug_unique ON clubs (slug)
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS clubs_invite_code_unique ON clubs (invite_code)
      WHERE invite_code IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS provisioning_jobs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL REFERENCES clubs (id) ON DELETE CASCADE,
        job_type text NOT NULL,
        status text NOT NULL DEFAULT 'queued',
        attempts integer NOT NULL DEFAULT 0,
        max_attempts integer NOT NULL DEFAULT 3,
        error_message text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS provisioning_jobs_status_idx
      ON provisioning_jobs (status, created_at)
    `);

    await queryRunner.query(`
      UPDATE users
      SET ops_role = 'ops_break_glass'
      WHERE is_nasaq_admin = true AND ops_role IS NULL
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS provisioning_jobs`);
    await queryRunner.query(`DROP INDEX IF EXISTS clubs_invite_code_unique`);
    await queryRunner.query(`DROP INDEX IF EXISTS clubs_slug_unique`);
    await queryRunner.query(`
      ALTER TABLE clubs
      DROP COLUMN IF EXISTS provisioning_error,
      DROP COLUMN IF EXISTS tenant_schema_version,
      DROP COLUMN IF EXISTS invite_code,
      DROP COLUMN IF EXISTS listed_in_picker,
      DROP COLUMN IF EXISTS logo_url,
      DROP COLUMN IF EXISTS cliq_alias,
      DROP COLUMN IF EXISTS city,
      DROP COLUMN IF EXISTS primary_sport,
      DROP COLUMN IF EXISTS database_name,
      DROP COLUMN IF EXISTS status,
      DROP COLUMN IF EXISTS slug
    `);
    await queryRunner.query(`
      ALTER TABLE club_memberships
      DROP COLUMN IF EXISTS updated_at,
      DROP COLUMN IF EXISTS status,
      DROP COLUMN IF EXISTS is_super_admin
    `);
    await queryRunner.query(`
      ALTER TABLE users
      DROP COLUMN IF EXISTS ops_role
    `);
  }
}
