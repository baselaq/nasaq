"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { DashboardView } from "@/components/club/dashboard-view";
import { useAuth } from "@/components/auth-provider";

export default function DashboardPage() {
  const { accessToken, me, club, clubSlug } = useAuth();

  if (!accessToken) {
    return null;
  }

  return (
    <AdminLayout activePath="dashboard">
      <DashboardView
        token={accessToken}
        clubName={club?.name ?? clubSlug ?? "Club"}
        role={me?.role}
        plan={club?.plan}
        teamsHref="/teams"
        membersHref="/members"
      />
    </AdminLayout>
  );
}
