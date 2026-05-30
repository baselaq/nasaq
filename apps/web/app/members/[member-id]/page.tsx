"use client";

import { use } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { MemberFormView } from "@/components/club/member-form-view";
import { useAuth } from "@/components/auth-provider";

type MemberEditPageProps = {
  params: Promise<{ "member-id": string }>;
};

export default function MemberEditPage({ params }: MemberEditPageProps) {
  const { "member-id": memberId } = use(params);
  const { accessToken } = useAuth();

  if (!accessToken) {
    return null;
  }

  return (
    <AdminLayout activePath="members">
      <MemberFormView
        token={accessToken}
        memberId={memberId}
        membersHref="/members"
      />
    </AdminLayout>
  );
}
