import "reflect-metadata";
import { ValidationPipe, type INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { Logger } from "nestjs-pino";
import type { AppConfig } from "./config/app.config.js";
import { AppModule } from "./app.module.js";
import { setupSwagger } from "./swagger.js";

export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const configService = app.get(ConfigService);
  const appConfig = configService.get<AppConfig>("app", { infer: true });

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix(appConfig?.apiPrefix ?? "v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableShutdownHooks();

  if (appConfig?.isProduction) {
    app.use(helmet());
    app.enableCors({
      origin:
        appConfig.corsOrigins.length > 0 ? appConfig.corsOrigins : false,
      credentials: true,
    });
  } else {
    app.enableCors({
      origin: true,
      credentials: true,
    });
  }

  setupSwagger(app, configService);

  await app.init();

  return app;
}
