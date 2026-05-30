"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { MembersListView } from "@/components/club/members-list-view";
import { useAuth } from "@/components/auth-provider";

export default function MembersPage() {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return null;
  }

  return (
    <AdminLayout activePath="members">
      <MembersListView
        token={accessToken}
        newMemberHref="/members/new"
        memberHref={(memberId) => `/members/${memberId}`}
        backHref="/dashboard"
      />
    </AdminLayout>
  );
}
