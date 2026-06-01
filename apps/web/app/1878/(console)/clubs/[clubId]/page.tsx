"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import type { OpsClub } from "@/lib/api-client";
import { opsClubSnapshotFromSummary } from "@/lib/ops-club-navigation";
import { useRequireOpsAuth, useOps } from "@/components/ops/ops-provider";
import { ProvisionClubWizard } from "@/components/ops/provision-club-wizard";
import { ErrorBanner } from "@/components/ui/error-banner";

export default function OpsClubManagePage() {
  const params = useParams<{ clubId: string }>();
  const clubId = params.clubId;
  const router = useRouter();
  const ops = useRequireOpsAuth();
  const { activeClub, selectClub } = useOps();

  const handleEnterActiveClub = useCallback(
    async (club: OpsClub) => {
      await selectClub(opsClubSnapshotFromSummary(club));
      router.push("/1878/dashboard");
    },
    [router, selectClub],
  );

  if (ops.status !== "authenticated" || !ops.accessToken) {
    return null;
  }

  if (!clubId) {
    return (
      <>
        <ErrorBanner message="Club id is missing from the URL." />
        <Link
          href="/1878/clubs"
          className="mt-4 inline-block text-sm text-primary"
        >
          ← Back to clubs
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="mb-4">
        <Link href="/1878/clubs" className="text-sm text-primary hover:underline">
          ← Back to clubs
        </Link>
      </div>

      <ProvisionClubWizard
        clubId={clubId}
        token={ops.accessToken}
        onEnterActiveClub={(club) => {
          void handleEnterActiveClub(club);
        }}
        onClubUpdated={(club) => {
          if (club.status === "active" && activeClub?.id !== club.id) {
            void selectClub(opsClubSnapshotFromSummary(club));
          }
        }}
      />
    </>
  );
}
