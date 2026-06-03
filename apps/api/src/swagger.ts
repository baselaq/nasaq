import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import type { AppConfig } from "./config/app.config.js";

export function setupSwagger(
  app: INestApplication,
  configService: ConfigService,
): void {
  const appConfig = configService.get<AppConfig>("app", { infer: true });

  if (!appConfig?.swaggerEnabled) {
    return;
  }

  const config = new DocumentBuilder()
    .setTitle("Nasaq API")
    .setDescription("Club management platform API")
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("docs", app, document);
}
