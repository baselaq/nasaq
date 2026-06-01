"use client";

import { use } from "react";
import { MemberFormView } from "@/components/club/member-form-view";
import { useRequireOpsClub } from "@/components/ops/ops-provider";

type OpsMemberEditPageProps = {
  params: Promise<{ "member-id": string }>;
};

export default function OpsMemberEditPage({ params }: OpsMemberEditPageProps) {
  const { "member-id": memberId } = use(params);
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
      memberId={memberId}
      membersHref="/1878/members"
    />
  );
}
