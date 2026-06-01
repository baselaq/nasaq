export const CLUB_STATUSES = [
  "draft",
  "provisioning",
  "provisioning_failed",
  "pending_super_admin",
  "pending_go_live",
  "active",
  "suspended",
  "archived",
] as const;

export type ClubStatus = (typeof CLUB_STATUSES)[number];

export const LIVE_CLUB_STATUSES = ["active"] as const;

export function isClubLive(status: ClubStatus): boolean {
  return status === "active";
}
