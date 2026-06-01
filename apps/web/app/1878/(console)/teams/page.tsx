"use client";

import { TeamsView } from "@/components/club/teams-view";
import { useRequireOpsClub } from "@/components/ops/ops-provider";

export default function OpsTeamsPage() {
  const ops = useRequireOpsClub();

  if (
    ops.status !== "authenticated" ||
    !ops.accessToken ||
    !ops.activeClub
  ) {
    return null;
  }

  return (
    <TeamsView
      token={ops.accessToken}
      clubId={ops.activeClub.id}
      backHref="/1878/dashboard"
    />
  );
}
