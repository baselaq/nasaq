"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiError,
  fetchOpsClubs,
  type OpsClubSummary,
} from "@/lib/api-client";
import { useRequireOwnerAuth, useOwner } from "@/components/owner/owner-provider";
import { OwnerShell } from "@/components/owner/owner-shell";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

export default function OwnerClubsPage() {
  const router = useRouter();
  const owner = useRequireOwnerAuth();
  const { accessToken, activeClub, selectClub, signOut } = owner;
  const [search, setSearch] = useState("");
  const [clubs, setClubs] = useState<OpsClubSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadClubs = useCallback(
    async (query = search) => {
      if (!accessToken) {
        return;
      }

      setLoading(true);
      try {
        const data = await fetchOpsClubs(accessToken, query);
        setClubs(data);
      } catch (caught) {
        if (caught instanceof ApiError && caught.status === 401) {
          await signOut();
        } else {
          setError(
            caught instanceof ApiError ? caught.message : "Something went wrong.",
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [accessToken, search, signOut],
  );

  useEffect(() => {
    if (owner.status === "authenticated" && accessToken) {
      void loadClubs();
    }
  }, [owner.status, accessToken, loadClubs]);

  async function handleSelectClub(club: OpsClubSummary) {
    await selectClub({
      id: club.id,
      name: club.name,
      plan: club.plan,
    });
    router.push("/1878/dashboard");
  }

  if (owner.status !== "authenticated" || !accessToken) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950">
        <p className="text-sm text-zinc-400">Loading...</p>
      </main>
    );
  }

  return (
    <OwnerShell
      clubName={activeClub?.name ?? null}
      activePath="clubs"
      onSignOut={() => {
        void signOut();
      }}
    >
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100">Clubs</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Search and select a club to manage teams, members, and dashboard.
          </p>
        </div>

        {error ? <ErrorBanner message={error} /> : null}

        <div className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <TextField
            label="Search clubs"
            placeholder="Club name"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
          <Button
            label="Search"
            onClick={() => {
              void loadClubs(search);
            }}
          />

          {loading ? (
            <p className="text-sm text-zinc-400">Loading...</p>
          ) : clubs.length === 0 ? (
            <p className="text-sm text-zinc-400">No clubs found.</p>
          ) : (
            <div className="grid gap-3">
              {clubs.map((club) => (
                <button
                  key={club.id}
                  type="button"
                  onClick={() => {
                    void handleSelectClub(club);
                  }}
                  className={`rounded-xl border px-4 py-4 text-left transition ${
                    activeClub?.id === club.id
                      ? "border-teal-500 bg-teal-950/40"
                      : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-zinc-100">{club.name}</p>
                      <p className="text-sm text-zinc-400">
                        {club.plan} plan · {club.memberCount} members ·{" "}
                        {club.teamCount} teams
                      </p>
                    </div>
                    <p className="font-mono text-xs text-zinc-500">{club.id}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </OwnerShell>
  );
}
