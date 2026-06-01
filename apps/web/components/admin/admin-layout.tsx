"use client";

import { useEffect, type PropsWithChildren } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { AdminSidebarLayout } from "@/components/admin/admin-sidebar-layout";

type AdminLayoutProps = PropsWithChildren<{
  activePath: "dashboard" | "teams" | "members";
}>;

const pageTitles = {
  dashboard: "Dashboard",
  teams: "Teams",
  members: "Members",
} as const;

export function AdminLayout({ activePath, children }: AdminLayoutProps) {
  const router = useRouter();
  const { status, me, club, clubSlug, signOut } = useAuth();

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [router, status]);

  const clubName = club?.name ?? clubSlug ?? "Club";

  if (status !== "authenticated" || !me?.clubId) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </main>
    );
  }

  return (
    <AdminSidebarLayout
      clubName={clubName}
      role={me.role}
      activePath={activePath}
      pageTitle={pageTitles[activePath]}
      onSignOut={() => {
        void signOut().then(() => {
          router.replace("/login");
        });
      }}
    >
      {children}
    </AdminSidebarLayout>
  );
}
