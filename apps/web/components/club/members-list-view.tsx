"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ApiError,
  fetchMembers,
  fetchTeams,
  type Member,
  type MemberStatus,
  type Team,
} from "@/lib/api-client";
import { FilterChip } from "@/components/club/filter-chip";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

const STATUS_OPTIONS: Array<MemberStatus | "all"> = [
  "all",
  "active",
  "inactive",
  "pending",
];

function statusLabel(value: MemberStatus | "all"): string {
  switch (value) {
    case "active":
      return "Active";
    case "inactive":
      return "Inactive";
    case "pending":
      return "Pending";
    default:
      return "All";
  }
}

type MembersListViewProps = {
  token: string;
  clubId?: string | null;
  newMemberHref: string;
  memberHref: (memberId: string) => string;
  backHref?: string;
};

export function MembersListView({
  token,
  clubId,
  newMemberHref,
  memberHref,
  backHref,
}: MembersListViewProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("");
  const [teamId, setTeamId] = useState<string | undefined>();
  const [memberStatus, setMemberStatus] = useState<MemberStatus | "all">("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const clubScope = { token, clubId };

  const teamNameById = useMemo(
    () => new Map(teams.map((team) => [team.id, team.name])),
    [teams],
  );

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchMembers(clubScope, {
        search,
        sport,
        teamId,
        status: memberStatus === "all" ? undefined : memberStatus,
      });
      setMembers(data);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, clubId, memberStatus, search, sport, teamId]);

  useEffect(() => {
    void fetchTeams(clubScope)
      .then(setTeams)
      .catch(() => {
        setTeams([]);
      });
  }, [token, clubId]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Members</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Search, filter, and manage your club roster.
        </p>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="flex flex-col gap-4">
          <TextField
            label="Search by name"
            placeholder="Search members"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
          <TextField
            label="Filter by sport"
            placeholder="e.g. Football"
            value={sport}
            onChange={(event) => {
              setSport(event.target.value);
            }}
          />

          <div>
            <p className="mb-2 text-sm font-semibold text-zinc-900">Team</p>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                label="All teams"
                selected={!teamId}
                onClick={() => {
                  setTeamId(undefined);
                }}
              />
              {teams.map((team) => (
                <FilterChip
                  key={team.id}
                  label={team.name}
                  selected={teamId === team.id}
                  onClick={() => {
                    setTeamId(team.id);
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-zinc-900">Status</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((value) => (
                <FilterChip
                  key={value}
                  label={statusLabel(value)}
                  selected={memberStatus === value}
                  onClick={() => {
                    setMemberStatus(value);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <Link
        href={newMemberHref}
        className="inline-flex h-11 items-center justify-center rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
      >
        Add member
      </Link>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading...</p>
      ) : members.length === 0 ? (
        <p className="text-sm text-zinc-500">No members found.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {members.map((member) => (
            <li key={member.id}>
              <Link
                href={memberHref(member.id)}
                className="block rounded-xl border border-zinc-200 bg-white px-4 py-4 transition hover:border-zinc-300"
              >
                <p className="font-semibold text-zinc-900">{member.name}</p>
                <p className="mt-1 text-sm text-zinc-500">
                  {member.sport} · {statusLabel(member.status)}
                </p>
                {member.teamIds.length > 0 ? (
                  <p className="mt-1 text-sm text-zinc-500">
                    {member.teamIds
                      .map((id) => teamNameById.get(id) ?? id)
                      .join(", ")}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {backHref ? (
        <a href={backHref} className="text-sm font-semibold text-zinc-500">
          ← Back to dashboard
        </a>
      ) : null}
    </div>
  );
}
