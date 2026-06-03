import { registerAs } from "@nestjs/config";

function parseCorsOrigins(raw: string | undefined): string[] {
  if (!raw?.trim()) {
    return [];
  }

  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const appConfig = registerAs("app", () => {
  const environment = process.env.NODE_ENV ?? "development";

  return {
    port: parseInt(process.env.PORT ?? "3000", 10),
    environment,
    isProduction: environment === "production",
    isTest: environment === "test",
    apiPrefix: "v1",
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS),
    swaggerEnabled: process.env.SWAGGER_ENABLED === "true",
  };
});

export type AppConfig = ReturnType<typeof appConfig>;
