"use client";

import { MembersListView } from "@/components/club/members-list-view";
import { useRequireOpsClub } from "@/components/ops/ops-provider";

export default function OpsMembersPage() {
  const ops = useRequireOpsClub();

  if (
    ops.status !== "authenticated" ||
    !ops.accessToken ||
    !ops.activeClub
  ) {
    return null;
  }

  return (
    <MembersListView
      token={ops.accessToken}
      clubId={ops.activeClub.id}
      newMemberHref="/1878/members/new"
      memberHref={(memberId) => `/1878/members/${memberId}`}
      backHref="/1878/dashboard"
    />
  );
}
