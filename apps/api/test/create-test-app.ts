import type { INestApplication, Type } from "@nestjs/common";
import {
  ClassSerializerInterceptor,
  ValidationPipe,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Test, type TestingModuleBuilder } from "@nestjs/testing";
import { Logger } from "nestjs-pino";
import { AppModule } from "../src/app.module.js";

export async function createTestApp(options?: {
  controllers?: Type<unknown>[];
  configure?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
}): Promise<INestApplication> {
  let builder = Test.createTestingModule({
    imports: [AppModule],
    controllers: options?.controllers ?? [],
  });

  if (options?.configure) {
    builder = options.configure(builder);
  }

  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication({ bufferLogs: true });

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix("v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.enableShutdownHooks();

  await app.init();

  return app;
}
