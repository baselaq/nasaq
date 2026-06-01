"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, createOpsClub } from "@/lib/api-client";
import { useRequireOpsAuth } from "@/components/ops/ops-provider";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

export default function OpsNewClubPage() {
  const router = useRouter();
  const ops = useRequireOpsAuth();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate() {
    if (!ops.accessToken || name.trim().length < 2) {
      setError("Club name must be at least 2 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const club = await createOpsClub(
        {
          name: name.trim(),
          ...(slug.trim() ? { slug: slug.trim().toLowerCase() } : {}),
        },
        ops.accessToken,
      );
      router.push(`/1878/clubs/${club.id}`);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (ops.status !== "authenticated" || !ops.accessToken) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create club</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start ops provisioning for a new club. A dedicated database is created
          automatically.
        </p>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      <div className="grid gap-4 rounded-xl border bg-card p-6">
        <TextField
          autoFocus
          label="Club name"
          placeholder="Amman United FC"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
        <TextField
          label="Slug override (optional)"
          placeholder="amman-united"
          value={slug}
          onChange={(event) => {
            setSlug(event.target.value);
          }}
        />
        <Button
          label="Create and provision"
          loading={submitting}
          onClick={() => {
            void handleCreate();
          }}
        />
      </div>
    </div>
  );
}
