"use client";

import { DashboardView } from "@/components/club/dashboard-view";
import { useRequireOpsClub } from "@/components/ops/ops-provider";

export default function OpsDashboardPage() {
  const ops = useRequireOpsClub();

  if (
    ops.status !== "authenticated" ||
    !ops.accessToken ||
    !ops.activeClub
  ) {
    return null;
  }

  return (
    <DashboardView
      token={ops.accessToken}
      clubId={ops.activeClub.id}
      clubName={ops.activeClub.name}
      role="nasaq_admin"
      plan={ops.activeClub.plan}
      teamsHref="/1878/teams"
      membersHref="/1878/members"
    />
  );
}
