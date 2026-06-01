import type { MigrationInterface, QueryRunner } from "typeorm";

export class CoachTeamAssignments1748610000006 implements MigrationInterface {
  name = "CoachTeamAssignments1748610000006";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS coach_team_assignments (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL REFERENCES clubs (id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        team_id uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT coach_team_assignments_user_team_unique UNIQUE (user_id, team_id)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS coach_team_assignments_club_user_idx
      ON coach_team_assignments (club_id, user_id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS coach_team_assignments`);
  }
}
