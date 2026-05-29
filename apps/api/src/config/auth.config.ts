import { registerAs } from "@nestjs/config";

export const authConfig = registerAs("auth", () => ({
  jwtSecret: process.env.JWT_SECRET ?? "",
  jwtAccessTtl: process.env.JWT_ACCESS_TTL ?? "7d",
}));

export type AuthConfig = ReturnType<typeof authConfig>;
