"use client";

import { use } from "react";
import { MemberFormView } from "@/components/club/member-form-view";
import { OwnerShell } from "@/components/owner/owner-shell";
import { useRequireOwnerClub } from "@/components/owner/owner-provider";

type OwnerMemberEditPageProps = {
  params: Promise<{ "member-id": string }>;
};

export default function OwnerMemberEditPage({ params }: OwnerMemberEditPageProps) {
  const { "member-id": memberId } = use(params);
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
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 [&_a]:text-zinc-400 [&_h1]:text-zinc-100 [&_input]:border-zinc-700 [&_input]:bg-zinc-950 [&_input]:text-zinc-100 [&_label_span]:text-zinc-300 [&_p]:text-zinc-400 [&_.border-zinc-200]:border-zinc-800 [&_.bg-white]:bg-zinc-950 [&_.text-zinc-900]:text-zinc-100">
        <MemberFormView
          token={owner.accessToken}
          clubId={owner.activeClub.id}
          memberId={memberId}
          membersHref="/1878/members"
        />
      </div>
    </OwnerShell>
  );
}
