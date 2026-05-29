import "reflect-metadata";
import { DataSource } from "typeorm";
import { databaseConfig } from "../config/database.config.js";
import { Init1748610000000 } from "./migrations/1748610000000-init.js";
import { OtpChallenges1748610000001 } from "./migrations/1748610000001-otp-challenges.js";

const db = databaseConfig();

export const AppDataSource = new DataSource({
  type: "postgres",
  host: db.host,
  port: db.port,
  username: db.username,
  password: db.password,
  database: db.database,
  entities: [],
  migrations: [Init1748610000000, OtpChallenges1748610000001],
  synchronize: false,
});
