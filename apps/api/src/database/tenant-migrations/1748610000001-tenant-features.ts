import type { MigrationInterface, QueryRunner } from "typeorm";

export class TenantFeatures1748610000001 implements MigrationInterface {
  name = "TenantFeatures1748610000001";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE event_series (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        team_id uuid REFERENCES teams (id) ON DELETE SET NULL,
        type text NOT NULL,
        title text NOT NULL,
        location text,
        maps_url text,
        rrule text NOT NULL,
        series_start timestamptz NOT NULL,
        series_end timestamptz NOT NULL,
        CONSTRAINT event_series_type_check CHECK (type IN ('training', 'match', 'club_event'))
      )
    `);

    await queryRunner.query(`
      CREATE INDEX event_series_club_id_idx ON event_series (club_id)
    `);

    await queryRunner.query(`
      CREATE TABLE events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        team_id uuid REFERENCES teams (id) ON DELETE SET NULL,
        series_id uuid REFERENCES event_series (id) ON DELETE SET NULL,
        type text NOT NULL,
        title text NOT NULL,
        start_at timestamptz NOT NULL,
        end_at timestamptz NOT NULL,
        location text,
        maps_url text,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT events_type_check CHECK (type IN ('training', 'match', 'club_event'))
      )
    `);

    await queryRunner.query(`
      CREATE INDEX events_club_id_idx ON events (club_id)
    `);

    await queryRunner.query(`
      CREATE INDEX events_club_start_at_idx ON events (club_id, start_at)
    `);

    await queryRunner.query(`
      CREATE TABLE rsvps (
        event_id uuid NOT NULL REFERENCES events (id) ON DELETE CASCADE,
        member_id uuid NOT NULL REFERENCES members (id) ON DELETE CASCADE,
        status text NOT NULL DEFAULT 'no_response',
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (event_id, member_id),
        CONSTRAINT rsvps_status_check CHECK (status IN ('going', 'not_going', 'maybe', 'no_response'))
      )
    `);

    await queryRunner.query(`
      CREATE TABLE fee_types (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        name text NOT NULL,
        default_amount_jod numeric(12, 2) NOT NULL,
        CONSTRAINT fee_types_club_name_unique UNIQUE (club_id, name)
      )
    `);

    await queryRunner.query(`
      CREATE TABLE invoices (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        member_id uuid NOT NULL REFERENCES members (id) ON DELETE CASCADE,
        fee_type_id uuid NOT NULL REFERENCES fee_types (id) ON DELETE RESTRICT,
        amount_jod numeric(12, 2) NOT NULL,
        status text NOT NULL DEFAULT 'unpaid',
        due_date date NOT NULL,
        reference_code text NOT NULL,
        marked_paid_at timestamptz,
        confirmed_at timestamptz,
        CONSTRAINT invoices_status_check CHECK (
          status IN ('unpaid', 'pending_confirmation', 'paid', 'overdue')
        ),
        CONSTRAINT invoices_reference_code_unique UNIQUE (reference_code)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX invoices_club_id_idx ON invoices (club_id)
    `);

    await queryRunner.query(`
      CREATE TABLE announcements (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        author_user_id uuid NOT NULL,
        audience_type text NOT NULL,
        audience_ref text NOT NULL DEFAULT '',
        body text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT announcements_audience_type_check CHECK (
          audience_type IN ('club', 'team', 'members')
        )
      )
    `);

    await queryRunner.query(`
      CREATE INDEX announcements_club_created_at_idx ON announcements (club_id, created_at DESC)
    `);

    await queryRunner.query(`
      CREATE TABLE attendance_records (
        event_id uuid NOT NULL REFERENCES events (id) ON DELETE CASCADE,
        member_id uuid NOT NULL REFERENCES members (id) ON DELETE CASCADE,
        status text NOT NULL,
        marked_by_user_id uuid NOT NULL,
        client_timestamp timestamptz NOT NULL,
        PRIMARY KEY (event_id, member_id),
        CONSTRAINT attendance_records_status_check CHECK (
          status IN ('present', 'absent', 'excused')
        )
      )
    `);

    await queryRunner.query(`
      CREATE TABLE activity_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        type text NOT NULL,
        payload jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX activity_events_club_created_at_idx ON activity_events (club_id, created_at DESC)
    `);

    await queryRunner.query(`
      CREATE TABLE member_registration_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        club_id uuid NOT NULL,
        token_hash text NOT NULL UNIQUE,
        expires_at timestamptz NOT NULL,
        used_at timestamptz
      )
    `);

    await queryRunner.query(`
      CREATE INDEX member_registration_tokens_club_id_idx ON member_registration_tokens (club_id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS member_registration_tokens`);
    await queryRunner.query(`DROP TABLE IF EXISTS activity_events`);
    await queryRunner.query(`DROP TABLE IF EXISTS attendance_records`);
    await queryRunner.query(`DROP TABLE IF EXISTS announcements`);
    await queryRunner.query(`DROP TABLE IF EXISTS invoices`);
    await queryRunner.query(`DROP TABLE IF EXISTS fee_types`);
    await queryRunner.query(`DROP TABLE IF EXISTS rsvps`);
    await queryRunner.query(`DROP TABLE IF EXISTS events`);
    await queryRunner.query(`DROP TABLE IF EXISTS event_series`);
  }
}
