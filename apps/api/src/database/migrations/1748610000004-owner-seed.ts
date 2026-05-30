import type { MigrationInterface, QueryRunner } from "typeorm";

export class OwnerSeed1748610000004 implements MigrationInterface {
  name = "OwnerSeed1748610000004";

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS is_system boolean NOT NULL DEFAULT false
    `);

    const ownerPhone = process.env.OWNER_PHONE ?? "+962780001878";

    await queryRunner.query(
      `
      INSERT INTO users (phone, is_nasaq_admin, is_system)
      VALUES ($1, true, true)
      ON CONFLICT (phone) DO UPDATE
      SET is_nasaq_admin = true, is_system = true
    `,
      [ownerPhone],
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const ownerPhone = process.env.OWNER_PHONE ?? "+962780001878";

    await queryRunner.query(`DELETE FROM users WHERE phone = $1 AND is_system = true`, [
      ownerPhone,
    ]);

    await queryRunner.query(`
      ALTER TABLE users DROP COLUMN IF EXISTS is_system
    `);
  }
}
