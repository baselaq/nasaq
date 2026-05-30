"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { MemberFormView } from "@/components/club/member-form-view";
import { useAuth } from "@/components/auth-provider";

export default function NewMemberPage() {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return null;
  }

  return (
    <AdminLayout activePath="members">
      <MemberFormView token={accessToken} membersHref="/members" />
    </AdminLayout>
  );
}
