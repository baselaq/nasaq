"use client";

import { MemberFormView } from "@/components/club/member-form-view";
import { useRequireOpsClub } from "@/components/ops/ops-provider";

export default function OpsNewMemberPage() {
  const ops = useRequireOpsClub();

  if (
    ops.status !== "authenticated" ||
    !ops.accessToken ||
    !ops.activeClub
  ) {
    return null;
  }

  return (
    <MemberFormView
      token={ops.accessToken}
      clubId={ops.activeClub.id}
      membersHref="/1878/members"
    />
  );
}
