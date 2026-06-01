"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, loginOps, type ClubStatus } from "@/lib/api-client";
import { routeAfterOpsClubSelect } from "@/lib/ops-club-navigation";
import { useOps } from "@/components/ops/ops-provider";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { TextField } from "@/components/ui/text-field";

export default function OpsLoginPage() {
  const router = useRouter();
  const { status, signIn, activeClub } = useOps();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (status === "authenticated") {
      if (activeClub) {
        const status = (activeClub.status as ClubStatus | undefined) ?? "active";
        router.replace(routeAfterOpsClubSelect(status, activeClub.id));
        return;
      }

      router.replace("/1878/clubs");
    }
  }, [status, activeClub, router]);

  async function handleLogin() {
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await loginOps(password);
      await signIn(result.accessToken);
      setPassword("");
      router.replace("/1878/clubs");
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading" || status === "authenticated") {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </main>
    );
  }

  return (
    <AuthShell
      title="Nasaq Ops"
      subtitle="Sign in with the ops password. Default dev password: nasaq-owner-1878"
    >
      {error ? <ErrorBanner message={error} /> : null}
      <TextField
        autoFocus
        label="Ops password"
        type="password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
        }}
      />
      <Button
        label="Sign in"
        loading={submitting}
        onClick={() => {
          void handleLogin();
        }}
      />
    </AuthShell>
  );
}
