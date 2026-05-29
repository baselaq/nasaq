import type { MigrationInterface, QueryRunner } from "typeorm";

export class Init1748610000000 implements MigrationInterface {
  name = "Init1748610000000";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    await queryRunner.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        phone text NOT NULL,
        is_nasaq_admin boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT users_phone_unique UNIQUE (phone)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE clubs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        plan text NOT NULL DEFAULT 'free',
        settings jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT clubs_plan_check CHECK (plan IN ('free', 'standard'))
      )
    `);

    await queryRunner.query(`
      CREATE TABLE club_memberships (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        club_id uuid NOT NULL REFERENCES clubs (id) ON DELETE CASCADE,
        role text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT club_memberships_role_check CHECK (role IN ('admin', 'coach')),
        CONSTRAINT club_memberships_user_club_unique UNIQUE (user_id, club_id)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX club_memberships_user_id_idx ON club_memberships (user_id)
    `);

    await queryRunner.query(`
      CREATE INDEX club_memberships_club_id_idx ON club_memberships (club_id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS club_memberships`);
    await queryRunner.query(`DROP TABLE IF EXISTS clubs`);
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
  }
}
