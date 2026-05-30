import type { MigrationInterface, QueryRunner } from "typeorm";

export class Teams1748610000002 implements MigrationInterface {
  name = "Teams1748610000002";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE teams (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL REFERENCES clubs (id) ON DELETE CASCADE,
        name text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT teams_club_name_unique UNIQUE (club_id, name)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX teams_club_id_idx ON teams (club_id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS teams`);
  }
}
