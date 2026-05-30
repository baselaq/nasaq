"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { DashboardView } from "@/components/club/dashboard-view";
import { useAuth } from "@/components/auth-provider";

export default function DashboardPage() {
  const { accessToken, club, me } = useAuth();

  if (!accessToken || !club) {
    return null;
  }

  return (
    <AdminLayout activePath="dashboard">
      <DashboardView
        token={accessToken}
        clubName={club.name}
        role={me?.role}
        plan={club.plan}
        teamsHref="/teams"
        membersHref="/members"
      />
    </AdminLayout>
  );
}
