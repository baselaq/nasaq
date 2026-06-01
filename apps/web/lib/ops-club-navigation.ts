import type { ClubStatus, OpsClub, OpsClubSummary } from "@/lib/api-client";
import type { OpsClubSnapshot } from "@/lib/ops-token-storage";
import type { useRouter } from "next/navigation";

type AppRouter = ReturnType<typeof useRouter>;

type OpsClubRef = OpsClubSummary | OpsClub;

export function opsClubSnapshotFromSummary(club: OpsClubRef): OpsClubSnapshot {
  return {
    id: club.id,
    name: club.name,
    slug: club.slug,
    plan: club.plan,
    status: club.status,
  };
}

export function routeAfterOpsClubSelect(status: ClubStatus, clubId: string): string {
  if (status === "active") {
    return "/1878/dashboard";
  }

  return `/1878/clubs/${clubId}`;
}

export async function selectOpsClubAndNavigate(
  club: OpsClubRef,
  selectClub: (club: OpsClubSnapshot) => Promise<void>,
  router: AppRouter,
): Promise<void> {
  await selectClub(opsClubSnapshotFromSummary(club));
  router.push(routeAfterOpsClubSelect(club.status, club.id));
}
