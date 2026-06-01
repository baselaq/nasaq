"use client";

import { useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  ApiError,
  fetchOpsClub,
  type OpsClub,
} from "@/lib/api-client";
import { OpsSidebarLayout } from "@/components/ops/ops-sidebar-layout";
import type { OpsNavPath } from "@/components/ops/ops-app-sidebar";
import { useOps, useRequireOpsAuth } from "@/components/ops/ops-provider";

const pageTitles: Record<OpsNavPath, string> = {
  clubs: "Clubs",
  "clubs-new": "Create club",
  "club-manage": "Manage club",
  waitlist: "Waitlist",
  "upgrade-requests": "Upgrade requests",
  dashboard: "Dashboard",
  teams: "Teams",
  members: "Members",
};

function resolveActivePath(pathname: string): OpsNavPath {
  if (pathname === "/1878/clubs/new") {
    return "clubs-new";
  }

  if (pathname.startsWith("/1878/clubs/")) {
    return "club-manage";
  }

  if (pathname === "/1878/clubs") {
    return "clubs";
  }

  if (pathname.startsWith("/1878/waitlist")) {
    return "waitlist";
  }

  if (pathname.startsWith("/1878/upgrade-requests")) {
    return "upgrade-requests";
  }

  if (pathname.startsWith("/1878/teams")) {
    return "teams";
  }

  if (pathname.startsWith("/1878/members")) {
    return "members";
  }

  return "dashboard";
}

export function OpsConsoleLayout({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ clubId?: string }>();
  const ops = useRequireOpsAuth();
  const [routeClub, setRouteClub] = useState<OpsClub | null>(null);

  const activePath = resolveActivePath(pathname);
  const manageClubId = params.clubId;

  useEffect(() => {
    if (!ops.accessToken || !manageClubId || ops.activeClub?.id === manageClubId) {
      if (!manageClubId) {
        setRouteClub(null);
      }
      return;
    }

    let cancelled = false;

    void fetchOpsClub(ops.accessToken, manageClubId)
      .then((club) => {
        if (!cancelled) {
          setRouteClub(club);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setRouteClub(null);
          if (error instanceof ApiError && error.status === 404) {
            router.replace("/1878/clubs");
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [manageClubId, ops.accessToken, ops.activeClub?.id, router]);

  const displayClub = useMemo(() => {
    if (ops.activeClub) {
      return ops.activeClub;
    }

    if (routeClub) {
      return {
        id: routeClub.id,
        name: routeClub.name,
        slug: routeClub.slug,
        status: routeClub.status,
      };
    }

    return null;
  }, [ops.activeClub, routeClub]);

  if (ops.status !== "authenticated" || !ops.accessToken) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </main>
    );
  }

  return (
    <OpsSidebarLayout
      accessToken={ops.accessToken}
      displayClub={displayClub}
      hasClubContext={Boolean(ops.activeClub)}
      activePath={activePath}
      pageTitle={pageTitles[activePath]}
      onSignOut={() => {
        void ops.signOut().then(() => {
          router.replace("/1878");
        });
      }}
    >
      {children}
    </OpsSidebarLayout>
  );
}
