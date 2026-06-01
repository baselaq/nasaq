"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontalIcon } from "lucide-react";
import {
  ApiError,
  fetchOpsClubs,
  goLiveOpsClub,
  retryOpsProvisioning,
  type ClubStatus,
  type OpsClubSummary,
} from "@/lib/api-client";
import { CLUB_STATUSES, CLUB_STATUS_LABELS } from "@/lib/club-statuses";
import { isOpsSessionInvalid } from "@/lib/ops-session";
import { selectOpsClubAndNavigate } from "@/lib/ops-club-navigation";
import { useOps } from "@/components/ops/ops-provider";
import { ClubStatusBadge } from "@/components/ops/club-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorBanner } from "@/components/ui/error-banner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
});

type OpsClubsRegistryProps = {
  accessToken: string;
};

export function OpsClubsRegistry({ accessToken }: OpsClubsRegistryProps) {
  const router = useRouter();
  const { selectClub, signOut } = useOps();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClubStatus[]>([]);
  const [clubs, setClubs] = useState<OpsClubSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actingOnClubId, setActingOnClubId] = useState<string | null>(null);

  const loadClubs = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchOpsClubs(accessToken, {
        search,
        status: statusFilter.length > 0 ? statusFilter : undefined,
      });
      setClubs(data);
    } catch (caught) {
      if (isOpsSessionInvalid(caught)) {
        await signOut();
        setError("Session expired. Sign in again.");
      } else {
        setError(
          caught instanceof ApiError ? caught.message : "Something went wrong.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, search, signOut, statusFilter]);

  useEffect(() => {
    void loadClubs();
  }, [loadClubs]);

  function toggleStatus(status: ClubStatus) {
    setStatusFilter((current) =>
      current.includes(status)
        ? current.filter((entry) => entry !== status)
        : [...current, status],
    );
  }

  async function handleQuickAction(
    club: OpsClubSummary,
    action: "retry" | "go-live" | "enter-workspace",
  ) {
    setActingOnClubId(club.id);
    setError(null);

    try {
      if (action === "retry") {
        await retryOpsProvisioning(club.id, accessToken);
        await loadClubs();
        return;
      }

      if (action === "go-live") {
        await goLiveOpsClub(club.id, accessToken);
        await loadClubs();
        return;
      }

      await selectOpsClubAndNavigate(club, selectClub, router);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Action failed.",
      );
    } finally {
      setActingOnClubId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clubs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search clubs, run lifecycle actions, or open a club workspace.
          </p>
        </div>
        <Link href="/1878/clubs/new">
          <Button label="Create club" className="w-auto" />
        </Link>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <TextField
          label="Search"
          placeholder="Club name or slug"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
        />

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Status</p>
          <div className="flex flex-wrap gap-2">
            {CLUB_STATUSES.map((status) => {
              const selected = statusFilter.includes(status);
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    toggleStatus(status);
                  }}
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Badge
                    variant={selected ? "default" : "outline"}
                    className={cn("cursor-pointer capitalize")}
                  >
                    {CLUB_STATUS_LABELS[status]}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        {loading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading clubs...</p>
        ) : clubs.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No clubs found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Club</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Members</TableHead>
                <TableHead className="text-right">Teams</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {clubs.map((club) => (
                <TableRow
                  key={club.id}
                  className="cursor-pointer"
                  onClick={() => {
                    router.push(`/1878/clubs/${club.id}`);
                  }}
                >
                  <TableCell className="font-medium">{club.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {club.slug}
                  </TableCell>
                  <TableCell>
                    <ClubStatusBadge status={club.status} />
                  </TableCell>
                  <TableCell className="capitalize">{club.plan}</TableCell>
                  <TableCell className="text-right">{club.memberCount}</TableCell>
                  <TableCell className="text-right">{club.teamCount}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {dateFormatter.format(new Date(club.createdAt))}
                  </TableCell>
                  <TableCell onClick={(event) => event.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${club.name}`}
                            disabled={actingOnClubId === club.id}
                          >
                            <MoreHorizontalIcon className="size-4" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            router.push(`/1878/clubs/${club.id}`);
                          }}
                        >
                          Manage
                        </DropdownMenuItem>
                        {club.status === "active" ? (
                          <DropdownMenuItem
                            onClick={() => {
                              void handleQuickAction(club, "enter-workspace");
                            }}
                          >
                            Enter workspace
                          </DropdownMenuItem>
                        ) : null}
                        {club.status === "provisioning_failed" ? (
                          <DropdownMenuItem
                            onClick={() => {
                              void handleQuickAction(club, "retry");
                            }}
                          >
                            Retry provisioning
                          </DropdownMenuItem>
                        ) : null}
                        {club.status === "pending_go_live" ? (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                void handleQuickAction(club, "go-live");
                              }}
                            >
                              Go live
                            </DropdownMenuItem>
                          </>
                        ) : null}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
