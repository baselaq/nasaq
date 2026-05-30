import "reflect-metadata";
import { DataSource } from "typeorm";
import { databaseConfig } from "../config/database.config.js";
import { Init1748610000000 } from "./migrations/1748610000000-init.js";
import { OtpChallenges1748610000001 } from "./migrations/1748610000001-otp-challenges.js";
import { Teams1748610000002 } from "./migrations/1748610000002-teams.js";
import { Members1748610000003 } from "./migrations/1748610000003-members.js";
import { OwnerSeed1748610000004 } from "./migrations/1748610000004-owner-seed.js";

const db = databaseConfig();

export const AppDataSource = new DataSource({
  type: "postgres",
  host: db.host,
  port: db.port,
  username: db.username,
  password: db.password,
  database: db.database,
  entities: [],
  migrations: [
    Init1748610000000,
    OtpChallenges1748610000001,
    Teams1748610000002,
    Members1748610000003,
    OwnerSeed1748610000004,
  ],
  synchronize: false,
});
