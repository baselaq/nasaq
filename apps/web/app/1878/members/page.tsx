"use client";

import { MembersListView } from "@/components/club/members-list-view";
import { OwnerShell } from "@/components/owner/owner-shell";
import { useRequireOwnerClub } from "@/components/owner/owner-provider";

export default function OwnerMembersPage() {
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
      activePath="members"
      onSignOut={() => {
        void owner.signOut();
      }}
    >
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 [&_a]:text-teal-300 [&_h1]:text-zinc-100 [&_input]:border-zinc-700 [&_input]:bg-zinc-950 [&_input]:text-zinc-100 [&_label_span]:text-zinc-300 [&_p]:text-zinc-400 [&_.border-zinc-200]:border-zinc-800 [&_.bg-white]:bg-zinc-950 [&_.text-zinc-500]:text-zinc-500 [&_.text-zinc-600]:text-zinc-400 [&_.text-zinc-900]:text-zinc-100">
        <MembersListView
          token={owner.accessToken}
          clubId={owner.activeClub.id}
          newMemberHref="/1878/members/new"
          memberHref={(memberId) => `/1878/members/${memberId}`}
          backHref="/1878/dashboard"
        />
      </div>
    </OwnerShell>
  );
}
