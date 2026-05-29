import "reflect-metadata";
import { AppDataSource } from "./data-source.js";

async function runMigrations(): Promise<void> {
  await AppDataSource.initialize();
  await AppDataSource.runMigrations();
  await AppDataSource.destroy();
}

runMigrations().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
