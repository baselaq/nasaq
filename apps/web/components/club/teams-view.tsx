"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ApiError,
  createTeam,
  deleteTeam,
  fetchTeams,
  updateTeam,
  type Team,
} from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";
import { UpgradeBanner } from "@/components/club/upgrade-banner";

type TeamsViewProps = {
  token: string;
  clubId?: string | null;
  backHref?: string;
};

export function TeamsView({ token, clubId, backHref }: TeamsViewProps) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [loading, setLoading] = useState(false);

  const clubScope = { token, clubId };

  const loadTeams = useCallback(async () => {
    try {
      const data = await fetchTeams(clubScope);
      setTeams(data);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    }
  }, [token, clubId]);

  useEffect(() => {
    void loadTeams();
  }, [loadTeams]);

  async function handleSave() {
    if (name.trim().length < 2) {
      setError("Team name must be at least 2 characters.");
      return;
    }

    setLoading(true);
    setError(null);
    setShowUpgrade(false);

    try {
      if (editingId) {
        await updateTeam(editingId, name.trim(), clubScope);
      } else {
        await createTeam(name.trim(), clubScope);
      }

      setName("");
      setEditingId(null);
      await loadTeams();
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        caught.code === "tier_limit_reached" &&
        caught.metadata?.upgradeCta
      ) {
        setShowUpgrade(true);
        setError(null);
      } else {
        setError(
          caught instanceof ApiError ? caught.message : "Something went wrong.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(teamId: string) {
    setLoading(true);
    setError(null);

    try {
      await deleteTeam(teamId, clubScope);
      if (editingId === teamId) {
        setEditingId(null);
        setName("");
      }
      await loadTeams();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Teams</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Create and manage teams for your club.
        </p>
      </div>

      {showUpgrade ? (
        <UpgradeBanner
          title="Free plan limit reached"
          body="Upgrade to add more teams on the standard plan."
        />
      ) : null}

      {error ? <ErrorBanner message={error} /> : null}

      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <TextField
          label="Team name"
          placeholder="e.g. U14 Boys"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
        <div className="mt-4">
          <Button
            label={editingId ? "Save team" : "Add team"}
            loading={loading}
            onClick={() => {
              void handleSave();
            }}
          />
        </div>
      </div>

      {teams.length === 0 ? (
        <p className="text-sm text-zinc-500">No teams yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {teams.map((team) => (
            <li
              key={team.id}
              className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="font-semibold text-zinc-900">{team.name}</p>
              <div className="flex gap-4">
                <button
                  type="button"
                  className="text-sm font-semibold text-teal-700"
                  onClick={() => {
                    setEditingId(team.id);
                    setName(team.name);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-sm font-semibold text-red-600"
                  onClick={() => {
                    void handleDelete(team.id);
                  }}
                >
                  Delete
                </button>
              </div>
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
