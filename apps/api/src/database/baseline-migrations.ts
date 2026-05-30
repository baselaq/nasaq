import type { DataSource } from "typeorm";

export type BaselineDecision = "skip" | "baseline" | "fresh";

export function resolveBaselineDecision(input: {
  usersTableExists: boolean;
  recordedMigrationCount: number;
}): BaselineDecision {
  if (input.recordedMigrationCount > 0) {
    return "skip";
  }

  if (input.usersTableExists) {
    return "baseline";
  }

  return "fresh";
}

export async function baselineExistingSchema(
  dataSource: DataSource,
  migrations: Array<{ name: string; timestamp: number }>,
): Promise<BaselineDecision> {
  const usersTableExists = await dataSource.query(`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'users'
    ) AS "exists"
  `);

  await dataSource.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      timestamp bigint NOT NULL,
      name varchar NOT NULL
    )
  `);

  const migrationRows = await dataSource.query(`
    SELECT COUNT(*)::int AS count FROM migrations
  `);

  const decision = resolveBaselineDecision({
    usersTableExists: Boolean(usersTableExists[0]?.exists),
    recordedMigrationCount: Number(migrationRows[0]?.count ?? 0),
  });

  if (decision !== "baseline") {
    return decision;
  }

  for (const migration of migrations) {
    await dataSource.query(
      `
      INSERT INTO migrations (timestamp, name)
      SELECT $1::bigint, $2::varchar
      WHERE NOT EXISTS (
        SELECT 1 FROM migrations WHERE name = $2::varchar
      )
    `,
      [migration.timestamp, migration.name],
    );
  }

  const ownerPhone = process.env.OWNER_PHONE ?? "+962780001878";

  await dataSource.query(
    `
    INSERT INTO users (phone, is_nasaq_admin, is_system)
    VALUES ($1, true, true)
    ON CONFLICT (phone) DO UPDATE
    SET is_nasaq_admin = true, is_system = true
  `,
    [ownerPhone],
  );

  return "baseline";
}
