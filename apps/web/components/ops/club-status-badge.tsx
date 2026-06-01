import type { ClubStatus } from "@/lib/api-client";

const STATUS_LABELS: Record<ClubStatus, string> = {
  draft: "Draft",
  provisioning: "Provisioning",
  provisioning_failed: "Provisioning failed",
  pending_super_admin: "Needs super admin",
  pending_go_live: "Pending go-live",
  active: "Active",
  suspended: "Suspended",
  archived: "Archived",
};

const STATUS_STYLES: Record<ClubStatus, string> = {
  draft: "bg-zinc-800 text-zinc-300",
  provisioning: "bg-amber-950/60 text-amber-300",
  provisioning_failed: "bg-red-950/60 text-red-300",
  pending_super_admin: "bg-sky-950/60 text-sky-300",
  pending_go_live: "bg-violet-950/60 text-violet-300",
  active: "bg-teal-950/60 text-teal-300",
  suspended: "bg-orange-950/60 text-orange-300",
  archived: "bg-zinc-800 text-zinc-500",
};

type ClubStatusBadgeProps = {
  status: ClubStatus;
};

export function ClubStatusBadge({ status }: ClubStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
