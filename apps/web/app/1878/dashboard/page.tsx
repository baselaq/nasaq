"use client";

import { DashboardView } from "@/components/club/dashboard-view";
import { OwnerShell } from "@/components/owner/owner-shell";
import { useRequireOwnerClub } from "@/components/owner/owner-provider";

export default function OwnerDashboardPage() {
  const owner = useRequireOwnerClub();

  if (
    owner.status !== "authenticated" ||
    !owner.accessToken ||
    !owner.activeClub
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950">
        <p className="text-sm text-zinc-400">Loading...</p>
      </main>
    );
  }

  return (
    <OwnerShell
      clubName={owner.activeClub.name}
      activePath="dashboard"
      onSignOut={() => {
        void owner.signOut();
      }}
    >
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 [&_a]:border-zinc-700 [&_a]:bg-zinc-950 [&_a]:text-teal-300 [&_h1]:text-zinc-100 [&_h2]:text-zinc-100 [&_p]:text-zinc-400 [&_.rounded-2xl]:border-zinc-800 [&_.rounded-2xl]:bg-zinc-950 [&_.text-3xl]:text-zinc-100 [&_.text-zinc-500]:text-zinc-500 [&_.text-zinc-600]:text-zinc-400 [&_.text-zinc-900]:text-zinc-100">
        <DashboardView
          token={owner.accessToken}
          clubId={owner.activeClub.id}
          clubName={owner.activeClub.name}
          role="nasaq_admin"
          plan={owner.activeClub.plan}
          teamsHref="/1878/teams"
          membersHref="/1878/members"
        />
      </div>
    </OwnerShell>
  );
}
