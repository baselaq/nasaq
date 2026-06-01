"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ApiError,
  assignOpsSuperAdmin,
  fetchOpsClub,
  goLiveOpsClub,
  retryOpsProvisioning,
  updateOpsClubProfile,
  type OpsClub,
} from "@/lib/api-client";
import { normalizeJordanPhone } from "@/lib/phone";
import { ClubStatusBadge } from "@/components/ops/club-status-badge";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

type ProvisionClubWizardProps = {
  clubId: string;
  token: string;
  onClubUpdated?: (club: OpsClub) => void;
  onEnterActiveClub?: (club: OpsClub) => void;
};

const POLL_MS = 2000;

export function ProvisionClubWizard({
  clubId,
  token,
  onClubUpdated,
  onEnterActiveClub,
}: ProvisionClubWizardProps) {
  const onClubUpdatedRef = useRef(onClubUpdated);
  useEffect(() => {
    onClubUpdatedRef.current = onClubUpdated;
  }, [onClubUpdated]);
  const [club, setClub] = useState<OpsClub | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [superAdminPhone, setSuperAdminPhone] = useState("");
  const [profile, setProfile] = useState({
    name: "",
    slug: "",
    plan: "free" as "free" | "standard",
    primarySport: "",
    city: "",
    cliqAlias: "",
    listedInPicker: true,
  });

  const loadClub = useCallback(async () => {
    try {
      const data = await fetchOpsClub(token, clubId);
      setClub(data);
      setProfile({
        name: data.name,
        slug: data.slug,
        plan: data.plan === "standard" ? "standard" : "free",
        primarySport: data.primarySport ?? "",
        city: data.city ?? "",
        cliqAlias: data.cliqAlias ?? "",
        listedInPicker: data.listedInPicker,
      });
      onClubUpdatedRef.current?.(data);
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [clubId, token]);

  useEffect(() => {
    void loadClub();
  }, [loadClub]);

  useEffect(() => {
    if (!club || club.status !== "provisioning") {
      return;
    }

    const timer = window.setInterval(() => {
      void loadClub();
    }, POLL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [club, loadClub]);

  async function handleRetryProvisioning() {
    setSubmitting(true);
    setError(null);

    try {
      await retryOpsProvisioning(clubId, token);
      await loadClub();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAssignSuperAdmin() {
    const phone = normalizeJordanPhone(superAdminPhone);
    if (!phone) {
      setError("Enter a valid Jordan mobile number for the super admin.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const updated = await assignOpsSuperAdmin(clubId, phone, token);
      setClub(updated);
      onClubUpdated?.(updated);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveProfile() {
    setSubmitting(true);
    setError(null);

    try {
      const updated = await updateOpsClubProfile(
        clubId,
        {
          name: profile.name.trim(),
          slug: profile.slug.trim(),
          plan: profile.plan,
          primarySport: profile.primarySport.trim(),
          city: profile.city.trim(),
          cliqAlias: profile.cliqAlias.trim(),
          listedInPicker: profile.listedInPicker,
        },
        token,
      );
      setClub(updated);
      onClubUpdated?.(updated);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoLive() {
    setSubmitting(true);
    setError(null);

    try {
      const updated = await goLiveOpsClub(clubId, token);
      setClub(updated);
      onClubUpdated?.(updated);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !club) {
    return <p className="text-sm text-zinc-400">Loading club...</p>;
  }

  if (!club) {
    return error ? <ErrorBanner message={error} /> : null;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-zinc-100">{club.name}</h1>
        <ClubStatusBadge status={club.status} />
      </div>

      <p className="text-sm text-zinc-400">
        Host:{" "}
        <span className="font-mono text-zinc-300">{club.slug}.nasaq.com</span>
      </p>

      {error ? <ErrorBanner message={error} /> : null}

      {club.status === "provisioning" ? (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-lg font-semibold text-zinc-100">
            Provisioning database
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Creating the dedicated club database and running tenant migrations.
            This usually takes a few seconds.
          </p>
          <p className="mt-4 text-sm text-amber-300">Working...</p>
        </section>
      ) : null}

      {club.status === "provisioning_failed" ? (
        <section className="rounded-2xl border border-red-900/60 bg-red-950/20 p-6">
          <h2 className="text-lg font-semibold text-red-200">
            Provisioning failed
          </h2>
          {club.provisioningError ? (
            <p className="mt-2 text-sm text-red-300">
              {club.provisioningError}
            </p>
          ) : null}
          <div className="mt-4">
            <Button
              label="Retry provisioning"
              loading={submitting}
              onClick={() => {
                void handleRetryProvisioning();
              }}
            />
          </div>
        </section>
      ) : null}

      {club.status === "pending_super_admin" ? (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-lg font-semibold text-zinc-100">
            Assign super admin
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            The super admin receives magic-link access on the club host and can
            manage day-to-day operations after go-live.
          </p>
          <div className="mt-4 flex items-end gap-3">
            <span className="mb-3 text-sm font-semibold text-zinc-500">
              +962
            </span>
            <TextField
              label="Super admin mobile"
              placeholder="7X XXX XXXX"
              className="flex-1"
              value={superAdminPhone}
              onChange={(event) => {
                setSuperAdminPhone(event.target.value);
              }}
            />
          </div>
          <div className="mt-4">
            <Button
              label="Assign super admin"
              loading={submitting}
              onClick={() => {
                void handleAssignSuperAdmin();
              }}
            />
          </div>
        </section>
      ) : null}

      {club.status === "pending_go_live" ? (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-lg font-semibold text-zinc-100">
            Go-live checklist
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Complete the club profile, then publish the club to make it active
            in the picker and on its subdomain.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <TextField
              label="Display name"
              value={profile.name}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  name: event.target.value,
                }));
              }}
            />
            <TextField
              label="Slug"
              value={profile.slug}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  slug: event.target.value,
                }));
              }}
            />
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-300">
              Plan
              <select
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100"
                value={profile.plan}
                onChange={(event) => {
                  setProfile((current) => ({
                    ...current,
                    plan: event.target.value as "free" | "standard",
                  }));
                }}
              >
                <option value="free">Free</option>
                <option value="standard">Standard</option>
              </select>
            </label>
            <TextField
              label="Primary sport"
              value={profile.primarySport}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  primarySport: event.target.value,
                }));
              }}
            />
            <TextField
              label="City"
              value={profile.city}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  city: event.target.value,
                }));
              }}
            />
            <TextField
              label="CliQ alias"
              value={profile.cliqAlias}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  cliqAlias: event.target.value,
                }));
              }}
            />
          </div>

          <label className="mt-4 flex items-center gap-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={profile.listedInPicker}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  listedInPicker: event.target.checked,
                }));
              }}
            />
            Listed in club picker
          </label>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              label="Save profile"
              variant="ghost"
              loading={submitting}
              onClick={() => {
                void handleSaveProfile();
              }}
            />
            <Button
              label="Go live"
              loading={submitting}
              onClick={() => {
                void handleGoLive();
              }}
            />
          </div>
        </section>
      ) : null}

      {club.status === "active" ? (
        <section className="rounded-2xl border border-teal-900/60 bg-teal-950/20 p-6">
          <h2 className="text-lg font-semibold text-teal-200">Club is live</h2>
          <p className="mt-2 text-sm text-teal-100/80">
            {club.slug}.nasaq.com is active
            {club.inviteCode ? ` · invite code ${club.inviteCode}` : ""}.
          </p>
          <div className="mt-4">
            <Button
              label="Open club dashboard"
              onClick={() => {
                if (club) {
                  onEnterActiveClub?.(club);
                }
              }}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
