import { SetMetadata } from "@nestjs/common";
import type { OpsRole } from "../../users/types/ops-role.js";

export const OPS_ROLE_KEY = "ops_role";

export const OpsRole = (role: OpsRole) => SetMetadata(OPS_ROLE_KEY, role);
