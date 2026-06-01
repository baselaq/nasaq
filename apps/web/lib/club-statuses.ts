import type { ClubStatus } from "@/lib/api-client";

export const CLUB_STATUSES: ClubStatus[] = [
  "draft",
  "provisioning",
  "provisioning_failed",
  "pending_super_admin",
  "pending_go_live",
  "active",
  "suspended",
  "archived",
];

export const CLUB_STATUS_LABELS: Record<ClubStatus, string> = {
  draft: "Draft",
  provisioning: "Provisioning",
  provisioning_failed: "Provisioning failed",
  pending_super_admin: "Pending super admin",
  pending_go_live: "Pending go-live",
  active: "Active",
  suspended: "Suspended",
  archived: "Archived",
};
