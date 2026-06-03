import { registerAs } from "@nestjs/config";

export const provisioningConfig = registerAs("provisioning", () => ({
  processInApi: process.env.PROVISIONING_EXTERNAL !== "true",
}));

export type ProvisioningConfig = ReturnType<typeof provisioningConfig>;
