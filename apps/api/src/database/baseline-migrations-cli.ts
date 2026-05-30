import "reflect-metadata";
import { AppDataSource } from "./data-source.js";
import { baselineExistingSchema } from "./baseline-migrations.js";
import { Init1748610000000 } from "./migrations/1748610000000-init.js";
import { OtpChallenges1748610000001 } from "./migrations/1748610000001-otp-challenges.js";
import { Teams1748610000002 } from "./migrations/1748610000002-teams.js";
import { Members1748610000003 } from "./migrations/1748610000003-members.js";
import { OwnerSeed1748610000004 } from "./migrations/1748610000004-owner-seed.js";

const migrations = [
  Init1748610000000,
  OtpChallenges1748610000001,
  Teams1748610000002,
  Members1748610000003,
  OwnerSeed1748610000004,
];

async function baselineMigrations(): Promise<void> {
  await AppDataSource.initialize();

  try {
    const result = await baselineExistingSchema(
      AppDataSource,
      migrations.map((migration) => ({
        name: migration.name,
        timestamp: Number(migration.name.match(/\d+$/)?.[0] ?? 0),
      })),
    );

    console.log(`Migration baseline: ${result}`);
  } finally {
    await AppDataSource.destroy();
  }
}

baselineMigrations().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
