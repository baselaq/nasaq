"use client";

import { useEffect, type PropsWithChildren } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { AdminShell } from "@/components/admin/admin-shell";

type AdminLayoutProps = PropsWithChildren<{
  activePath: "dashboard" | "teams" | "members";
}>;

export function AdminLayout({ activePath, children }: AdminLayoutProps) {
  const router = useRouter();
  const { status, club, signOut } = useAuth();

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (status === "needs-club-setup") {
      router.replace("/register");
    }
  }, [router, status]);

  if (status !== "authenticated" || !club) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">Loading...</p>
      </main>
    );
  }

  return (
    <AdminShell
      clubName={club.name}
      activePath={activePath}
      onSignOut={() => {
        void signOut().then(() => {
          router.replace("/login");
        });
      }}
    >
      {children}
    </AdminShell>
  );
}
