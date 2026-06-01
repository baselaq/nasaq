import { registerAs } from "@nestjs/config";

export const authConfig = registerAs("auth", () => ({
  jwtSecret: process.env.JWT_SECRET ?? "",
  jwtAccessTtl: process.env.JWT_ACCESS_TTL ?? "7d",
  ownerPhone: process.env.OWNER_PHONE ?? "+962780001878",
  ownerPassword: process.env.OWNER_PASSWORD ?? "",
  otpFixedCode: process.env.OTP_FIXED_CODE ?? "",
}));

export type AuthConfig = ReturnType<typeof authConfig>;
