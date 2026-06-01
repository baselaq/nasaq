export const OPS_ROLES = [
  "ops_viewer",
  "ops_provisioner",
  "ops_break_glass",
] as const;

export type OpsRole = (typeof OPS_ROLES)[number];

export function opsRoleIncludes(
  role: OpsRole | null | undefined,
  required: OpsRole,
): boolean {
  if (!role) {
    return false;
  }

  if (role === required) {
    return true;
  }

  const rank: Record<OpsRole, number> = {
    ops_viewer: 1,
    ops_provisioner: 2,
    ops_break_glass: 3,
  };

  return rank[role] >= rank[required];
}
