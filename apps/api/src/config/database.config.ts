import { registerAs } from "@nestjs/config";

export const databaseConfig = registerAs("database", () => ({
  host: process.env.DB_HOST ?? "localhost",
  port: parseInt(process.env.DB_PORT ?? "5432", 10),
  username: process.env.DB_USERNAME ?? "nasaq",
  password: process.env.DB_PASSWORD ?? "nasaq",
  database: process.env.DB_NAME ?? "nasaq",
}));

export type DatabaseConfig = ReturnType<typeof databaseConfig>;
