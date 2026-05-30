"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiError,
  createMember,
  fetchMember,
  fetchTeams,
  updateMember,
  type MemberStatus,
  type Team,
} from "@/lib/api-client";
import { FilterChip } from "@/components/club/filter-chip";
import { UpgradeBanner } from "@/components/club/upgrade-banner";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

const STATUS_OPTIONS: MemberStatus[] = ["active", "inactive", "pending"];

function statusLabel(value: MemberStatus): string {
  switch (value) {
    case "active":
      return "Active";
    case "inactive":
      return "Inactive";
    case "pending":
      return "Pending";
  }
}

type MemberFormViewProps = {
  token: string;
  clubId?: string | null;
  memberId?: string;
  membersHref: string;
};

export function MemberFormView({
  token,
  clubId,
  memberId,
  membersHref,
}: MemberFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(memberId);
  const clubScope = { token, clubId };

  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [sport, setSport] = useState("");
  const [memberStatus, setMemberStatus] = useState<MemberStatus>("active");
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadMember = useCallback(async () => {
    if (!memberId) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const member = await fetchMember(memberId, clubScope);
      setName(member.name);
      setDob(member.dob);
      setContactPhone(member.contactPhone);
      setGuardianPhone(member.guardianPhone ?? "");
      setSport(member.sport);
      setMemberStatus(member.status);
      setSelectedTeamIds(member.teamIds);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [memberId, token, clubId]);

  useEffect(() => {
    void fetchTeams(clubScope)
      .then(setTeams)
      .catch(() => {
        setTeams([]);
      });
  }, [token, clubId]);

  useEffect(() => {
    if (isEditing) {
      void loadMember();
    }
  }, [isEditing, loadMember]);

  function toggleTeam(teamId: string) {
    setSelectedTeamIds((current) =>
      current.includes(teamId)
        ? current.filter((id) => id !== teamId)
        : [...current, teamId],
    );
  }

  function validateForm(): string | null {
    if (name.trim().length < 2) {
      return "Name must be at least 2 characters.";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob.trim())) {
      return "Date of birth must be YYYY-MM-DD.";
    }
    if (contactPhone.trim().length < 8) {
      return "Contact phone is required.";
    }
    if (sport.trim().length < 2) {
      return "Sport is required.";
    }
    return null;
  }

  async function handleSave() {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);
    setShowUpgrade(false);

    const payload = {
      name: name.trim(),
      dob: dob.trim(),
      contactPhone: contactPhone.trim(),
      guardianPhone: guardianPhone.trim() || null,
      sport: sport.trim(),
      status: memberStatus,
      teamIds: selectedTeamIds,
    };

    try {
      if (isEditing && memberId) {
        await updateMember(memberId, payload, clubScope);
      } else {
        await createMember(payload, clubScope);
      }

      router.push(membersHref);
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        caught.code === "tier_limit_reached" &&
        caught.metadata?.upgradeCta
      ) {
        setShowUpgrade(true);
        setError(null);
      } else if (
        caught instanceof ApiError &&
        caught.code === "guardian_required"
      ) {
        setError("Guardian phone is required for members under 18.");
      } else {
        setError(
          caught instanceof ApiError ? caught.message : "Something went wrong.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">
          {isEditing ? "Edit member" : "Add member"}
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Members under 18 require a guardian phone number.
        </p>
      </div>

      {showUpgrade ? (
        <UpgradeBanner
          title="Free plan limit reached"
          body="Upgrade to add more members on the standard plan."
        />
      ) : null}

      {error ? <ErrorBanner message={error} /> : null}

      <div className="rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="flex flex-col gap-4">
          <TextField
            label="Full name"
            placeholder="Member name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
          <TextField
            label="Date of birth"
            placeholder="YYYY-MM-DD"
            value={dob}
            onChange={(event) => {
              setDob(event.target.value);
            }}
          />
          <TextField
            label="Contact phone"
            placeholder="+962..."
            value={contactPhone}
            onChange={(event) => {
              setContactPhone(event.target.value);
            }}
          />
          <TextField
            label="Guardian phone (minors)"
            placeholder="+962..."
            value={guardianPhone}
            onChange={(event) => {
              setGuardianPhone(event.target.value);
            }}
          />
          <TextField
            label="Sport"
            placeholder="e.g. Football"
            value={sport}
            onChange={(event) => {
              setSport(event.target.value);
            }}
          />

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

          <div>
            <p className="mb-2 text-sm font-semibold text-zinc-900">Teams</p>
            {teams.length === 0 ? (
              <p className="text-sm text-zinc-500">No teams yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {teams.map((team) => (
                  <FilterChip
                    key={team.id}
                    label={team.name}
                    selected={selectedTeamIds.includes(team.id)}
                    onClick={() => {
                      toggleTeam(team.id);
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <Button
            label={isEditing ? "Save member" : "Create member"}
            loading={loading}
            onClick={() => {
              void handleSave();
            }}
          />
        </div>
      </div>

      <a href={membersHref} className="text-sm font-semibold text-zinc-500">
        ← Back to members
      </a>
    </div>
  );
}
