import "reflect-metadata";
import { ConfigService } from "@nestjs/config";
import { Logger } from "nestjs-pino";
import type { AppConfig } from "./config/app.config.js";
import { createApp } from "./create-app.js";

async function bootstrap(): Promise<void> {
  const app = await createApp();
  const configService = app.get(ConfigService);
  const appConfig = configService.get<AppConfig>("app", { infer: true });
  const logger = app.get(Logger);

  const port = appConfig?.port ?? 3000;
  await app.listen(port, "0.0.0.0");

  logger.log(`API listening on port ${port}`);
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
