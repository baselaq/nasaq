"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { TeamsView } from "@/components/club/teams-view";
import { useAuth } from "@/components/auth-provider";

export default function TeamsPage() {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return null;
  }

  return (
    <AdminLayout activePath="teams">
      <TeamsView token={accessToken} backHref="/dashboard" />
    </AdminLayout>
  );
}
