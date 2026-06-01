import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { appConfig } from "../config/app.config.js";
import { authConfig } from "../config/auth.config.js";
import { databaseConfig } from "../config/database.config.js";
import { validationSchema } from "../config/validation.schema.js";
import { DatabaseModule } from "../database/database.module.js";
import { ProvisioningModule } from "./provisioning.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, authConfig],
      validationSchema,
      validationOptions: {
        abortEarly: true,
        allowUnknown: true,
      },
    }),
    DatabaseModule,
    ProvisioningModule,
  ],
})
export class WorkerModule {}
