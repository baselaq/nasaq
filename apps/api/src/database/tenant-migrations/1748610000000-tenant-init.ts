import type { MigrationInterface, QueryRunner } from "typeorm";

export class TenantInit1748610000000 implements MigrationInterface {
  name = "TenantInit1748610000000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    await queryRunner.query(`
      CREATE TABLE teams (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        name text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT teams_club_name_unique UNIQUE (club_id, name)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX teams_club_id_idx ON teams (club_id)
    `);

    await queryRunner.query(`
      CREATE TABLE members (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        name text NOT NULL,
        dob date NOT NULL,
        contact_phone text NOT NULL,
        guardian_phone text,
        sport text NOT NULL,
        status text NOT NULL DEFAULT 'active',
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT members_status_check CHECK (status IN ('active', 'inactive', 'pending'))
      )
    `);

    await queryRunner.query(`
      CREATE TABLE member_teams (
        member_id uuid NOT NULL REFERENCES members (id) ON DELETE CASCADE,
        team_id uuid NOT NULL REFERENCES teams (id) ON DELETE CASCADE,
        PRIMARY KEY (member_id, team_id)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX members_club_id_idx ON members (club_id)
    `);

    await queryRunner.query(`
      CREATE INDEX members_club_id_name_idx ON members (club_id, name)
    `);

    await queryRunner.query(`
      CREATE INDEX member_teams_team_id_idx ON member_teams (team_id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS member_teams`);
    await queryRunner.query(`DROP TABLE IF EXISTS members`);
    await queryRunner.query(`DROP TABLE IF EXISTS teams`);
  }
}
